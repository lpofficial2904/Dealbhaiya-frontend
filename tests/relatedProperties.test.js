import { test } from "node:test";
import assert from "node:assert/strict";
import { relatedProperties } from "../src/relatedProperties.js";

const pin = { latitude: 26.85, longitude: 75.72 };
const home = (id, extra = {}) => ({
  id,
  title: `${id} apartment`,
  type: "Apartment",
  purpose: "buy",
  bhk: 2,
  price: 6000000,
  city: "Jaipur",
  state: "Rajasthan",
  locality: "Mansarovar",
  area: 1200,
  coordinates: pin,
  publicationStatus: "published",
  ...extra,
});
const group = (result, name) =>
  result.groups.find((entry) => entry.id === name).items;

test("nearest recommendations use the opened listing pin and omit hidden, unavailable, duplicate and sample records", () => {
  const listing = home("opened");
  const nearest = home("nearest", {
    coordinates: { latitude: 26.851, longitude: 75.72 },
  });
  const properties = [
    listing,
    home("further", { coordinates: { latitude: 26.9, longitude: 75.72 } }),
    nearest,
    nearest,
    home("draft", { publicationStatus: "draft" }),
    home("archive", { publicationStatus: "archived" }),
    home("sold", { availability: "sold" }),
    home("rented", { availability: "rented" }),
    home("paused", { availability: "paused" }),
    home("sample", { sample: true }),
    home("rental", { purpose: "rent" }),
  ];
  const result = relatedProperties(properties, {
    listing,
    origin: { latitude: 10, longitude: 10 },
  });
  assert.deepEqual(
    group(result, "nearest").map((entry) => entry.id),
    ["nearest", "further"],
  );
  assert.equal(result.anchorSource, "property");
  assert.ok(group(result, "nearest")[0].distanceKm < 1);
  assert.equal(nearest.distanceKm, undefined);
  for (const entries of result.groups)
    assert.ok(
      entries.items.every(
        (entry) =>
          ![
            "opened",
            "draft",
            "archive",
            "sold",
            "rented",
            "paused",
            "sample",
            "rental",
          ].includes(entry.id),
      ),
    );
});

test("same city searches provide alternatives even when the exact budget has no matches", () => {
  const result = relatedProperties(
    [
      home("near-budget", { price: 6100000 }),
      home("above-budget", { price: 9000000 }),
      home("other-city", {
        city: "Mumbai",
        state: "Maharashtra",
        coordinates: { latitude: 19.1, longitude: 72.8 },
      }),
    ],
    {
      query: {
        location: "Jaipur",
        purpose: "buy",
        type: "Apartment",
        budget: "4000000",
      },
    },
  );
  assert.ok(group(result, "similar").length > 0);
  assert.ok(group(result, "similar").every((entry) => entry.city === "Jaipur"));
  assert.equal(group(result, "budget").length, 0);
  assert.equal(result.anchorSource, "matching-property");
});

test("budget matches respect minimum and maximum and prefer the selected property type", () => {
  const properties = [
    home("inside", { price: 6000000 }),
    home("upper", { price: 6500000 }),
    home("too-high", { price: 6500001 }),
    home("too-low", { price: 4999999 }),
    home("plot", { type: "Plot", bhk: 0 }),
    home("rental", { purpose: "rent", price: 20000 }),
  ];
  const result = relatedProperties(properties, {
    query: {
      location: "Jaipur",
      purpose: "buy",
      types: "Apartment",
      minBudget: "5000000",
      budget: "6500000",
    },
  });
  assert.deepEqual(
    group(result, "budget").map((entry) => entry.id),
    ["upper", "inside"],
  );
  assert.ok(
    group(result, "similar").every((entry) => entry.type === "Apartment"),
  );
});

test("rental recommendations never mix monthly rent and sale prices", () => {
  const result = relatedProperties(
    [
      home("sale", { price: 20000 }),
      home("rent-in", { purpose: "rent", price: 25000 }),
      home("rent-out", { purpose: "rent", price: 40000 }),
    ],
    { query: { purpose: "rent", location: "Jaipur", budget: "30000" } },
  );
  assert.equal(result.purpose, "rent");
  assert.deepEqual(
    group(result, "budget").map((entry) => entry.id),
    ["rent-in"],
  );
  assert.ok(
    result.groups.every((section) =>
      section.items.every((entry) => entry.purpose === "rent"),
    ),
  );
});

test("a shared locality name cannot override the city explicitly searched", () => {
  const properties = [
    home("wrong", {
      city: "Mumbai",
      state: "Maharashtra",
      locality: "Central",
      coordinates: null,
    }),
    home("right", { locality: "Central", coordinates: null }),
  ];
  const result = relatedProperties(properties, {
    query: { location: "Central Jaipur", purpose: "buy" },
  });
  assert.deepEqual(
    group(result, "nearest").map((entry) => entry.id),
    ["right"],
  );
  assert.equal(result.anchorSource, "none");
  assert.equal(result.groups[0].title, "Same locality");
  assert.ok(
    result.groups.every((section) =>
      section.items.every((entry) => entry.city === "Jaipur"),
    ),
  );
});

test("unresolved locations and missing GPS do not fall back to unrelated places", () => {
  const inventory = [home("a"), home("b")];
  assert.ok(
    relatedProperties(inventory, {
      query: { location: "Unknown City", budget: "8000000" },
    }).groups.every((entry) => entry.items.length === 0),
  );
  assert.ok(
    relatedProperties(inventory, {
      query: { nearby: "true", purpose: "buy", budget: "8000000" },
    }).groups.every((entry) => entry.items.length === 0),
  );
});

test("the most specific city and locality names win over partial place names", () => {
  const result = relatedProperties(
    [
      home("partial-city", {
        city: "Delhi",
        state: "Delhi",
        locality: "Central",
        coordinates: null,
      }),
      home("specific", {
        city: "New Delhi",
        state: "Delhi",
        locality: "Central Park",
        coordinates: null,
      }),
      home("partial-locality", {
        city: "New Delhi",
        state: "Delhi",
        locality: "Central",
        coordinates: null,
      }),
    ],
    { query: { location: "Central Park New Delhi", purpose: "buy" } },
  );
  assert.deepEqual(
    group(result, "nearest").map((entry) => entry.id),
    ["specific"],
  );
  assert.ok(
    group(result, "similar").every((entry) => entry.city === "New Delhi"),
  );
});

test("GPS radius is applied to all nearby-search recommendation groups", () => {
  const result = relatedProperties(
    [
      home("close"),
      home("far", { coordinates: { latitude: 27.2, longitude: 75.72 } }),
      home("no-pin", { coordinates: null }),
    ],
    {
      query: { nearby: "true", radius: "5", purpose: "buy", budget: "8000000" },
      origin: pin,
    },
  );
  assert.equal(result.anchorSource, "device");
  assert.equal(result.radius, 5);
  assert.ok(
    result.groups.every((section) =>
      section.items.every((entry) => entry.id === "close"),
    ),
  );
});

test("other explicit filters and native area units remain respected", () => {
  const result = relatedProperties(
    [
      home("valid", { furnishing: "Furnished" }),
      home("wrong-furnishing", { furnishing: "Unfurnished" }),
      home("bigha", { area: 9, areaUnit: "bigha", furnishing: "Furnished" }),
    ],
    {
      query: {
        location: "Jaipur",
        minArea: "1000",
        furnishing: "Furnished",
        budget: "8000000",
      },
    },
  );
  assert.ok(
    result.groups.every((section) =>
      section.items.every((entry) => entry.id === "valid"),
    ),
  );
});

test("direct property visits derive a comparable price range without inventing a search budget", () => {
  const listing = home("opened", { price: 8000000 });
  const result = relatedProperties(
    [
      listing,
      home("similar-price", { price: 7500000 }),
      home("too-cheap", { price: 3000000 }),
      home("too-expensive", { price: 12000000 }),
    ],
    { listing },
  );
  assert.deepEqual(
    group(result, "budget").map((entry) => entry.id),
    ["similar-price"],
  );
  assert.equal(result.groups[2].title, "Similar price range");
});

test("an explicit minimum-only price range is not capped by the opened listing price", () => {
  const listing = home("opened", { price: 6000000 });
  const result = relatedProperties(
    [listing, home("higher", { price: 12000000 })],
    { listing, query: { minBudget: "5000000" } },
  );
  assert.deepEqual(
    group(result, "budget").map((entry) => entry.id),
    ["higher"],
  );
});

test("bedroom searches do not present plots as similar bedroom configurations", () => {
  const result = relatedProperties(
    [home("home"), home("plot", { type: "Plot", bhk: 0 })],
    { query: { location: "Jaipur", types: "Apartment,Plot", bhk: "2" } },
  );
  assert.deepEqual(
    group(result, "similar").map((entry) => entry.id),
    ["home"],
  );
});
