import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import net from "node:net";
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import http from "node:http";
import { fileURLToPath } from "node:url";

const frontendRoot = fileURLToPath(new URL("..", import.meta.url));
const backendRoot = path.resolve(frontendRoot, "../backend");
const storage = fs.mkdtempSync(path.join(os.tmpdir(), "dealbhaiya-next-"));
const processes = [];
const runNode = promisify(execFile);
let origin,
  apiOrigin,
  adminCookie,
  cookie,
  property,
  logs = "";

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

function start(args, cwd, env) {
  const child = spawn(process.execPath, args, {
    cwd,
    env: { ...process.env, ...env },
    windowsHide: true,
  });
  child.stdout.on("data", (chunk) => {
    logs += chunk;
  });
  child.stderr.on("data", (chunk) => {
    logs += chunk;
  });
  processes.push(child);
  return child;
}

async function waitFor(url) {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* Server is starting. */
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`Server did not become ready: ${url}\n${logs}`);
}

async function request(route, { method = "GET", body, headers = {} } = {}) {
  return fetch(origin + route, {
    method,
    headers: {
      ...headers,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

function adminRequest(route, { method = "GET", body } = {}) {
  return fetch(`${apiOrigin}/api/admin${route}`, {
    method,
    headers: {
      ...(adminCookie ? { Cookie: adminCookie } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

before(
  async () => {
    const backendPort = await freePort();
    const frontendPort = await freePort();
    origin = `http://127.0.0.1:${frontendPort}`;
    const adminEnv = path.join(storage, "admin.env");
    fs.writeFileSync(
      adminEnv,
      "ADMIN_USERNAME=next-test-admin\nADMIN_PASSWORD=NextTestPassword123!\n",
    );
    apiOrigin = `http://127.0.0.1:${backendPort}`;
    start(["tests/serve.cjs"], backendRoot, {
      PORT: String(backendPort),
      DATA_DIR: storage,
      MONGODB_URI: "",
      ADMIN_ENV_FILE: adminEnv,
      JWT_SECRET: "next-integration-test-secret",
      FRONTEND_URL: origin,
      ADMIN_URL: apiOrigin,
    });
    await waitFor(apiOrigin + "/api/health");
    start(
      [
        "node_modules/next/dist/bin/next",
        "start",
        "--hostname",
        "127.0.0.1",
        "--port",
        String(frontendPort),
      ],
      frontendRoot,
      {
        API_ORIGIN: apiOrigin,
        SITE_URL: origin,
        NEXT_TELEMETRY_DISABLED: "1",
      },
    );
    await waitFor(origin + "/api/health");
  },
  { timeout: 60000 },
);

after(async () => {
  for (const child of processes.reverse()) {
    if (child.exitCode !== null) continue;
    const exited = new Promise((resolve) => child.once("exit", resolve));
    child.kill();
    await exited;
  }
  // This directory was created by this test, never user data.
  for (const name of fs.readdirSync(storage)) {
    const target = path.join(storage, name);
    if (fs.statSync(target).isDirectory()) {
      for (const file of fs.readdirSync(target))
        fs.unlinkSync(path.join(target, file));
      fs.rmdirSync(target);
    } else fs.unlinkSync(target);
  }
  fs.rmdirSync(storage);
});

test("Next homepage renders API content and the existing theme before JavaScript", async () => {
  const response = await request("/");
  const html = await response.text();
  assert.equal(response.status, 200, logs);
  assert.match(html, /Find your next address across India/);
  assert.match(html, /website-intro/);
  assert.match(html, /Preparing your property journey/);
  assert.match(html, /<noscript>/);
  assert.match(html, /<main id="main-content"/);
  assert.match(html, /class="property-promo\s/);
  assert.match(html, /class="portal-search/);
  for (const label of ["For Owners", "For Dealers / Builders", "For Buyers"])
    assert.ok(html.includes(label), label);
  assert.match(html, /application\/ld\+json/);
  assert.ok(html.includes(`href="${origin}/"`));
  assert.match(html, /_next\/static/);
  const stylesheetUrls = [...html.matchAll(/href="([^"]+\.css(?:\?[^"]*)?)"/g)]
    .map((match) => match[1])
    .filter((url) => url.startsWith("/_next/"));
  assert.ok(stylesheetUrls.length > 0);
  const styles = (
    await Promise.all(
      stylesheetUrls.map(async (url) => (await request(url)).text()),
    )
  ).join("\n");
  assert.match(styles, /tailwindcss v4/);
  assert.ok(styles.includes("--color-brand:#0065e8"));
  assert.match(styles, /@media not all and \(min-width:721px\)/);
  assert.ok(styles.includes("--banner-desktop"));
});

test("advanced property tools render on the server and private APIs require a session", async () => {
  const matches = await request("/matches");
  assert.equal(matches.status, 200);
  const html = await matches.text();
  assert.match(html, /Find your property match/);
  assert.match(html, /How matching works/);
  assert.match(html, /noindex/);
  const inventory = await (await request("/api/properties")).json();
  const detail = await request(`/property/${inventory.properties[0].id}`);
  const detailHtml = await detail.text();
  assert.equal(detail.status, 200);
  assert.doesNotMatch(detailHtml, /Your total-cost planner/);
  assert.match(detailHtml, /Home loan EMI calculator/);
  assert.match(detailHtml, /Reset loan estimate/);
  assert.match(detailHtml, /ESTIMATED MONTHLY EMI/);
  assert.match(detailHtml, /Total repayment/);
  const assistant = await request("/assistant");
  assert.equal(assistant.status, 200);
  const assistantHtml = await assistant.text();
  assert.match(assistantHtml, /AI Property Search Assistant/);
  assert.match(assistantHtml, /Speak your request/);
  assert.match(detailHtml, /Your private property notebook/);
  assert.match(
    detailHtml,
    /Price Trend &amp; Comparison|Price Trend & Comparison/,
  );
  assert.match(detailHtml, /With Societies/);
  for (const section of [
    "Top Gainers",
    "Popular builders",
    "More dealers who can help you",
    "Recommended Insights",
    "View property brochure",
  ])
    assert.ok(detailHtml.includes(section), section);
  for (const route of [
    "/api/account/offers",
    "/api/account/preferences",
    `/api/account/property-notes/${inventory.properties[0].id}`,
  ]) {
    assert.equal((await request(route)).status, 401, route);
  }
});

test("public routes support direct opening and repeated full-page refreshes with metadata", async () => {
  for (const route of [
    "/properties",
    "/compare",
    "/matches",
    "/assistant",
    "/insights",
    "/saved",
    "/account",
  ]) {
    for (let refresh = 0; refresh < 2; refresh++) {
      const response = await request(route, {
        headers: { "Cache-Control": "no-cache" },
      });
      const html = await response.text();
      assert.equal(response.status, 200, `${route} refresh ${refresh + 1}`);
      assert.match(html, /<title>/);
      assert.match(html, /rel="canonical"/);
      assert.doesNotMatch(html, /<h1[^>]*>404/);
    }
  }
});

test("the public proxy supports website sessions and excludes Admin endpoints", async () => {
  const credentials = {
    username: "next-test-admin",
    password: "NextTestPassword123!",
  };
  assert.equal((await request("/api/admin/site")).status, 404);
  assert.equal(
    (
      await request("/api/admin/auth/login", {
        method: "POST",
        body: credentials,
      })
    ).status,
    404,
  );
  const adminLogin = await adminRequest("/auth/login", {
    method: "POST",
    body: credentials,
  });
  assert.equal(adminLogin.status, 200);
  adminCookie = adminLogin.headers.get("set-cookie").split(";")[0];
  assert.equal(
    (await request("/api/admin/site", { headers: { Cookie: adminCookie } }))
      .status,
    404,
  );
  const registered = await request("/api/auth/register", {
    method: "POST",
    headers: { Origin: origin },
    body: {
      name: "Website Owner",
      email: "owner@example.test",
      password: "NextTestPassword123!",
      accountType: "owner",
    },
  });
  assert.equal(registered.status, 200);
  assert.equal(registered.headers.get("set-cookie"), null);
  const login = await request("/api/auth/login", {
    method: "POST",
    headers: { Origin: origin },
    body: {
      email: "owner@example.test",
      password: "NextTestPassword123!",
      accountType: "owner",
    },
  });
  assert.equal(login.status, 200);
  assert.match(login.headers.get("set-cookie"), /HttpOnly/i);
  cookie = login.headers.get("set-cookie").split(";")[0];
  assert.equal(
    (
      await (
        await request("/api/auth/me", { headers: { Cookie: cookie } })
      ).json()
    ).user.accountType,
    "owner",
  );
});

test("brochures upload and download through the public Next proxy and render a preview", async () => {
  const pdf = Buffer.from(
    "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n",
  );
  const uploaded = await fetch(origin + "/api/brochures", {
    method: "POST",
    headers: { Cookie: cookie, "Content-Type": "application/pdf" },
    body: pdf,
  });
  assert.equal(uploaded.status, 201);
  const { url } = await uploaded.json();
  const created = await request("/api/properties", {
    method: "POST",
    headers: { Cookie: cookie },
    body: {
      title: "Next brochure home",
      type: "Apartment",
      purpose: "buy",
      price: 5000000,
      area: 1000,
      bhk: 2,
      city: "Jaipur",
      locality: "Mansarovar",
      state: "Rajasthan",
      image: "https://example.test/home.jpg",
      status: "Ready to move",
      description:
        "A published apartment with a PDF brochure for integration testing.",
      amenities: [],
      brochureUrl: url,
      projectDetails: { developer: "Integration Builder" },
    },
  });
  assert.equal(created.status, 201);
  const listing = (await created.json()).property;
  const page = await request(`/property/${listing.id}`);
  const html = await page.text();
  assert.equal(page.status, 200);
  assert.match(html, /Download brochure/);
  assert.match(html, /PDF brochure for Next brochure home/);
  assert.match(html, /View brochure in full screen/);
  assert.match(html, /Previous brochure page/);
  assert.match(html, /Next brochure page/);
  assert.match(html, /Download property brochure PDF/);
  const worker = await request("/api/pdf-worker");
  assert.equal(worker.status, 200);
  assert.match(worker.headers.get("content-type"), /javascript/);
  assert.ok((await worker.text()).includes("pdfjsVersion"));
  assert.equal((html.match(/id="property-brochure"/g) || []).length, 1);
  assert.ok(
    html.indexOf('id="property-brochure"') <
      html.indexOf('id="market-research"'),
    "Brochure preview should appear before market research",
  );
  const download = await request(
    `/api/properties/${listing.id}/brochure?download=1`,
  );
  assert.equal(download.status, 200);
  assert.match(download.headers.get("content-disposition"), /^attachment/);
  assert.ok(Buffer.from(await download.arrayBuffer()).equals(pdf));
  const market = await request(`/api/properties/${listing.id}/market`);
  assert.equal(market.status, 200);
  const insights = await market.json();
  assert.equal(insights.brochureAvailable, true);
  assert.equal(insights.builders[0].name, "Integration Builder");
  await request(`/api/properties/${listing.id}`, {
    method: "DELETE",
    headers: { Cookie: cookie },
  });
});

test("published property pages render photos, floor plans, location and SEO on the server", async () => {
  const created = await adminRequest("/properties", {
    method: "POST",
    body: {
      title: "Next Mumbai Family Home",
      moreDetails: {
        about:
          "Extended project description saved from the administrator.\n\nMore information about this property.",
        overview: [
          { label: "Towers", value: "14" },
          { label: "Open area", value: "78%" },
        ],
        specifications: [
          { title: "Flooring", details: "Vitrified tiles in the living room." },
        ],
      },
      listingContact: {
        name: "Mumbai Sales Office",
        phone: "+91 90000 00001",
        whatsapp: "+91 90000 00002",
      },
      type: "Apartment",
      purpose: "buy",
      price: 8000000,
      area: 1100,
      bhk: 2,
      city: "Mumbai",
      state: "Maharashtra",
      locality: "Andheri",
      image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d",
      galleryImages: [
        "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea",
      ],
      floorPlans: [
        {
          name: "Garden-facing 2 BHK",
          image: "https://example.test/floor-plan.png",
          area: 1050,
          price: 8250000,
          maxPrice: 8950000,
          dimensions: "30 ft x 35 ft",
        },
        { name: "Corner 2 BHK" },
      ],
      coordinates: { latitude: 19.119, longitude: 72.846 },
      projectDetails: {
        developer: "Mumbai Project Developer",
        possession: "2028-06",
        reraNumber: "TEST/2028/77",
        units: 20,
      },
      pageContent: {
        highlights: ["Admin-managed corner residence"],
        additionalDetails: [{ label: "Road width", value: "40 feet" }],
        milestones: [{ label: "Site visit window", value: "December 2028" }],
        visibility: { notebook: false },
        developer: {
          name: "Mumbai Project Developer",
          builderId: "BID-TEST",
          verified: true,
        },
      },
      status: "Ready to move",
      description:
        "An authorised test home with spacious rooms and useful local facilities.",
      amenities: ["Parking"],
      amenityPhotos: [
        { name: "Residents’ gym", image: "https://example.test/gym.jpg" },
      ],
      topFacilities: ["Swimming Pool"],
      locationAdvantages: [
        { name: "Test Hospital", category: "Hospital", distanceKm: 1.2 },
      ],
    },
  });
  assert.equal(created.status, 201);
  property = (await created.json()).property;
  const response = await request("/property/" + property.id);
  const html = await response.text();
  assert.equal(response.status, 200, logs);
  assert.match(html, /<h1\b[^>]*>Next Mumbai Family Home<\/h1>/);
  assert.ok(html.includes('aria-label="Related to your search"'));
  assert.match(html, /Similar properties/);
  assert.match(html, /Mumbai Sales Office/);
  assert.match(html, /href="tel:\+919000000001"/);
  assert.match(html, /href="https:\/\/wa\.me\/919000000002\?text=/);
  assert.match(html, /aria-label="Show photo 2"/);
  assert.match(html, /View 2 photos/);
  assert.match(html, /Contact (?:<!-- -->)?owner/);
  assert.match(html, /Top Facilities/);
  assert.match(html, /Test Hospital/);
  assert.match(html, /Floor plans &amp; pricing/);
  assert.match(html, /Property details &amp; technical summary/);
  assert.ok(html.includes('id="more-about-property"'));
  assert.match(
    html.replace(/<!--.*?-->/g, ""),
    /More about Next Mumbai Family Home/,
  );
  assert.match(
    html,
    /Extended project description saved from the administrator/,
  );
  assert.match(html, /Interiors and other specifications/);
  assert.match(html, /Vitrified tiles in the living room/);
  assert.deepEqual(
    (await (await request(`/api/properties/${property.id}`)).json()).property
      .moreDetails.overview,
    [
      { label: "Towers", value: "14" },
      { label: "Open area", value: "78%" },
    ],
  );
  assert.match(html, /Mumbai Project Developer/);
  assert.match(html, /Admin-managed corner residence/);
  assert.match(html, /40 feet/);
  assert.match(html, /December 2028/);
  assert.match(html, /BID-TEST/);
  assert.match(html, /Admin verified developer/);
  assert.ok(!html.includes("Your private property notebook"));
  for (const title of [
    "About Property",
    "Key Highlights",
    "Additional Details",
    "Property Gallery",
    "Property Milestones",
    "Developer Details",
    "View Builder Properties",
  ]) {
    assert.ok(html.includes(title), title);
  }
  assert.ok(!html.includes("Invalid Date"));
  assert.match(html, /developer=Mumbai\+Project\+Developer/);
  assert.match(html, /Jun 2028/);
  assert.match(html, /TEST\/2028\/77/);
  assert.match(html, /30 ft x 35 ft/);
  assert.match(html, /aria-label="Next plan"/);
  assert.match(html, /aria-label="Enlarge floor plan: Garden-facing 2 BHK"/);
  assert.match(html, /Corner 2 BHK/);
  assert.match(html, /1,050 sq\.ft\./);
  assert.match(html, /82\.50 L/);
  assert.match(html, /89\.50 L/);
  assert.match(html, /openstreetmap\.org\/export\/embed\.html/);
  assert.match(html, /marker=19\.119%2C72\.846/);
  assert.match(html, /Amenities &amp; features/);
  assert.match(html, /aria-label="View Residents’ gym photo"/);
  assert.match(html, /https:\/\/example\.test\/gym\.jpg/);
  assert.match(html, /Closest listed place/);
  assert.ok(html.includes(`href="${origin}/property/${property.id}"`));
  assert.match(html, /"addressRegion":"Maharashtra"/);
});

test("a property added on the public website uses the same detail layout after publication", async () => {
  const created = await request("/api/properties", {
    method: "POST",
    headers: { Cookie: cookie, Origin: origin },
    body: {
      title: "Owner Detail Layout Test",
      type: "Apartment",
      purpose: "buy",
      price: 7200000,
      bhk: 2,
      area: 1000,
      city: "Jaipur",
      state: "Rajasthan",
      locality: "Malviya Nagar",
      image: "https://example.test/cover.jpg",
      status: "Ready to move",
      description:
        "An integration test listing with its own floor plan and amenity photograph.",
      listingContact: {
        phone: "+91 90000 00001",
        email: "listing@example.test",
      },
      floorPlans: [
        {
          name: "Owner 2 BHK plan",
          image: "https://example.test/owner-plan.png",
        },
      ],
      amenityPhotos: [
        { name: "Roof garden", image: "https://example.test/garden.jpg" },
      ],
    },
  });
  assert.equal(created.status, 201);
  const { property: ownerProperty } = await created.json();
  const route = `/property/${ownerProperty.id}`;
  if (ownerProperty.publicationStatus === "draft") {
    assert.equal((await request(route)).status, 404);
    assert.equal(
      (
        await adminRequest(`/properties/${ownerProperty.id}`, {
          method: "PATCH",
          body: { publicationStatus: "published" },
        })
      ).status,
      200,
    );
  }
  const page = await request(route);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /aria-label="Enlarge floor plan: Owner 2 BHK plan"/);
  assert.match(html, /aria-label="View Roof garden photo"/);
  assert.match(html, /View locality on Google Maps/);
  assert.match(html, /Listed by/);
  assert.match(html, /Website Owner/);
  assert.match(html, /href="tel:\+919000000001"/);
  assert.match(html, /href="https:\/\/wa\.me\/919000000001\?text=/);
  assert.match(html, /href="mailto:listing@example\.test"/);
  assert.doesNotMatch(html, /owner@example\.test/);
  const resultsHtml = await (
    await request("/properties?query=Owner%20Detail%20Layout%20Test")
  ).text();
  assert.match(resultsHtml, /Website Owner/);
  assert.match(resultsHtml, /href="tel:\+919000000001"/);
  assert.match(resultsHtml, /href="https:\/\/wa\.me\/919000000001\?text=/);
  for (const activity of [
    { kind: "view", propertyId: ownerProperty.id },
    { kind: "search", filters: { location: "Malviya Nagar", purpose: "buy" } },
  ]) {
    const recorded = await request("/api/account/activity", {
      method: "POST",
      headers: { Cookie: cookie, Origin: origin },
      body: activity,
    });
    assert.equal(recorded.status, 200);
  }
  const account = await (
    await request("/api/account", { headers: { Cookie: cookie } })
  ).json();
  assert.equal(account.recentViews[0].property.id, ownerProperty.id);
  assert.equal(account.recentSearches[0].filters.location, "Malviya Nagar");
  const managed = {
    highlights: ["Admin-managed owner listing"],
    developer: { name: "Managed Builder", verified: true },
    visibility: { calculator: false },
  };
  assert.equal(
    (
      await adminRequest(`/properties/${ownerProperty.id}`, {
        method: "PUT",
        body: { ...ownerProperty, pageContent: managed },
      })
    ).status,
    200,
  );
  const ownerEdit = await request(`/api/properties/${ownerProperty.id}`, {
    method: "PUT",
    headers: { Cookie: cookie, Origin: origin },
    body: { ...ownerProperty, pageContent: { developer: { verified: false } } },
  });
  assert.equal(ownerEdit.status, 200);
  await adminRequest(`/properties/${ownerProperty.id}`, {
    method: "PATCH",
    body: { publicationStatus: "published" },
  });
  const persisted = (
    await (await request(`/api/properties/${ownerProperty.id}`)).json()
  ).property;
  assert.equal(persisted.pageContent.developer.verified, true);
  assert.equal(
    persisted.pageContent.highlights[0],
    "Admin-managed owner listing",
  );
  const managedHtml = await (await request(route)).text();
  assert.ok(!managedHtml.includes('id="investment-calculator"'));
  assert.ok(!managedHtml.includes('id="loan-calculator"'));
  assert.match(managedHtml, /Admin-managed owner listing/);
});

test("older listings show their saved pricing and location without a floor plan or map pin", async () => {
  const { properties } = await (await request("/api/properties")).json();
  const sample = properties.find(
    (listing) => listing.sample && !listing.coordinates,
  );
  assert.ok(sample);
  const response = await request(`/property/${sample.id}`);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /Floor plan images haven.{0,8}t been added/);
  assert.match(html, /Property details &amp; technical summary/);
  assert.doesNotMatch(html, /RERA registration \(as listed\)/);
  assert.match(html, /View locality on Google Maps/);
  assert.doesNotMatch(html, /aria-label="Enlarge floor plan:/);
  assert.doesNotMatch(html, /openstreetmap\.org\/export\/embed\.html/);
});

test("CMS pages and metadata change through the admin API without rebuilding Next", async () => {
  const content = await (await adminRequest("/site")).json();
  const socialLinks = {
    facebook: "https://www.facebook.com/test-property-page",
    whatsapp: "https://wa.me/919000000001",
    instagram: "https://www.instagram.com/test-property-page/",
    youtube: "https://www.youtube.com/@test-property-page",
  };
  content.site.footer.socialLinks = socialLinks;
  content.site.pages["next-test-page"] = {
    slug: "next-test-page",
    title: "Dynamic Next page",
    intro: "Content from the API.",
    published: true,
    sections: [
      {
        id: "one",
        title: "API section",
        body: "Updated without rebuilding the website.",
      },
    ],
  };
  content.site.seo.pages["/next-test-page"] = {
    title: "Dynamic Next SEO",
    description: "Live CMS metadata",
    indexable: true,
  };
  const updated = await adminRequest("/site", {
    method: "PUT",
    body: content,
  });
  assert.equal(updated.status, 200);
  const response = await request("/next-test-page");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /<title>Dynamic Next SEO<\/title>/);
  assert.match(html, /Updated without rebuilding the website/);
  assert.match(html, /aria-label="Social media"/);
  for (const url of Object.values(socialLinks)) {
    assert.ok(
      html.includes(`href="${url}" target="_blank" rel="noopener noreferrer"`),
    );
  }

  const legacy = await updated.json();
  delete legacy.site.footer.socialLinks;
  const saved = await adminRequest("/site", { method: "PUT", body: legacy });
  assert.equal(saved.status, 200);
  assert.deepEqual((await saved.json()).site.footer.socialLinks, socialLinks);
});

test("search URLs render matching properties and filter pages are noindex", async () => {
  const response = await request("/properties?location=Mumbai");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /Next Mumbai Family Home/);
  assert.ok(html.includes('aria-label="Related to your search"'));
  assert.match(html, /Nearest properties/);
  assert.match(html, /name="robots" content="noindex, follow"/);
});

test("saved and account pages remain private to search engines", async () => {
  for (const route of ["/saved", "/account"]) {
    const response = await request(route);
    assert.equal(response.status, 200, route);
    assert.match(
      await response.text(),
      /name="robots" content="noindex, follow"/,
      route,
    );
  }
});

test("missing properties and CMS pages return real 404 status codes", async () => {
  for (const route of ["/property/does-not-exist", "/page-does-not-exist"]) {
    assert.equal((await request(route)).status, 404, route);
  }
});

test("Next sitemap and robots reflect published API inventory", async () => {
  const xml = await (await request("/sitemap.xml")).text();
  assert.ok(xml.includes(`${origin}/property/${property.id}`));
  assert.ok(xml.includes(`${origin}/next-test-page`));
  assert.ok(!xml.includes("/admin"));
  assert.match(
    await (await request("/robots.txt")).text(),
    /Disallow: \/api\//,
  );
});

test("authenticated image uploads and image reads work through the Next proxy", async () => {
  const photo = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jI0kAAAAASUVORK5CYII=",
    "base64",
  );
  const upload = await fetch(origin + "/api/uploads", {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: origin,
      "Content-Type": "application/octet-stream",
    },
    body: photo,
  });
  assert.equal(upload.status, 201);
  const { url } = await upload.json();
  const image = await request(url);
  assert.equal(image.status, 200);
  assert.match(image.headers.get("content-type"), /image\/png/);
  assert.deepEqual(Buffer.from(await image.arrayBuffer()), photo);
  assert.equal((await request("/websitemianlogo.png")).status, 200);
});

test("repeated frontend dev commands reuse this Next instance without a port conflict", async () => {
  const env = { ...process.env, FRONTEND_PORT: new URL(origin).port };
  const commands = await Promise.all([
    runNode(process.execPath, ["scripts/dev.mjs"], { cwd: frontendRoot, env }),
    runNode(process.execPath, ["scripts/dev.mjs"], { cwd: frontendRoot, env }),
  ]);
  for (const result of commands) {
    assert.match(result.stdout, /already running/);
    assert.ok(!result.stderr.includes("EADDRINUSE"));
  }
  assert.equal((await request("/api/health")).status, 200);
});

test("startup leaves an unrelated occupied port untouched and reports a clear error", async () => {
  const unrelated = http.createServer((_request, response) => {
    response.setHeader("Content-Type", "application/json");
    response.end(JSON.stringify({ application: "another-app" }));
  });
  await new Promise((resolve) => unrelated.listen(0, "127.0.0.1", resolve));
  const port = unrelated.address().port;
  try {
    await assert.rejects(
      runNode(process.execPath, ["scripts/dev.mjs"], {
        cwd: frontendRoot,
        env: { ...process.env, FRONTEND_PORT: String(port) },
      }),
      (error) =>
        error.code === 1 && /used by another server/.test(error.stderr),
    );
    assert.equal((await fetch(`http://127.0.0.1:${port}`)).status, 200);
  } finally {
    await new Promise((resolve) => unrelated.close(resolve));
  }
});

test("simultaneous cold starts create one Next server and release the startup lock", async () => {
  const port = await freePort();
  const script = `
    import { ensureFrontend, stopOwnedServer } from './scripts/frontend-runtime.mjs';
    const runtime = await ensureFrontend({ production: true });
    console.log('START_RESULT:' + (runtime.reused ? 'reused' : 'created'));
    process.stdin.once('data', () => {
      stopOwnedServer(runtime.child);
      process.exit(0);
    });
  `;
  const children = [0, 1].map(() =>
    start(["--input-type=module", "-e", script], frontendRoot, {
      FRONTEND_PORT: String(port),
      NEXT_TELEMETRY_DISABLED: "1",
    }),
  );
  const results = children.map(
    (child) =>
      new Promise((resolve, reject) => {
        let output = "";
        const timer = setTimeout(
          () => reject(new Error("Startup result timed out.\n" + logs)),
          30000,
        );
        child.stdout.on("data", (chunk) => {
          output += chunk;
          const result = output.match(/START_RESULT:(created|reused)/);
          if (result) {
            clearTimeout(timer);
            resolve(result[1]);
          }
        });
        child.once("exit", (code) => {
          clearTimeout(timer);
          reject(
            new Error(
              "Startup exited before its result: " + code + "\n" + output,
            ),
          );
        });
      }),
  );
  try {
    assert.deepEqual((await Promise.all(results)).sort(), [
      "created",
      "reused",
    ]);
    assert.equal(
      fs.existsSync(path.join(frontendRoot, ".next-start.lock")),
      false,
    );
  } finally {
    for (const child of children) {
      if (child.exitCode !== null) continue;
      const exited = new Promise((resolve) => child.once("exit", resolve));
      child.stdin.write("stop\n");
      await exited;
    }
  }
});

test("public admin links redirect to the independent admin application", async () => {
  const response = await fetch(origin + "/admin/content", {
    redirect: "manual",
  });
  assert.equal(response.status, 307);
  assert.match(
    response.headers.get("location"),
    /localhost:5174\/admin\/content$/,
  );
});

test("public proxy streams saved admin changes and immediately serves fresh content", async () => {
  const controller = new AbortController();
  let reader;
  const readUpdate = async () => {
    let frame = "";
    while (!frame.includes("\n\n")) {
      const chunk = await reader.read();
      assert.equal(chunk.done, false);
      frame += new TextDecoder().decode(chunk.value);
    }
    assert.match(frame, /event: update/);
    return JSON.parse(frame.split("data: ")[1].split("\n")[0]).version;
  };
  try {
    const stream = await fetch(origin + "/api/site/events", {
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
    });
    assert.equal(stream.status, 200);
    assert.match(stream.headers.get("content-type"), /text\/event-stream/);
    reader = stream.body.getReader();
    const original = await readUpdate();
    const current = await (await adminRequest("/site")).json();
    current.site.brand.tagline = "Immediately published website tagline";
    assert.equal(
      (await adminRequest("/site", { method: "PUT", body: current })).status,
      200,
    );
    assert.notEqual(await readUpdate(), original);
    const site = await (await request("/api/site")).json();
    assert.equal(site.site.brand.tagline, current.site.brand.tagline);
    assert.match(
      await (await request("/")).text(),
      /Immediately published website tagline/,
    );
  } finally {
    controller.abort();
    if (reader) await reader.cancel().catch(() => {});
  }
});
