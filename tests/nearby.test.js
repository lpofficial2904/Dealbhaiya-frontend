import { test } from "node:test";
import assert from "node:assert/strict";
import {
  distanceKm,
  nearbyProperties,
  nearbyListingRecommendations,
  setNearbyOrigin,
  getNearbyOrigin,
  validCoordinates,
  subscribeNearbyOrigin,
  nearbySearchUrl,
  nearbyLocalities,
} from "../src/nearby.js";
const origin = { latitude: 26.85, longitude: 75.72 };
const homes = [
  {
    id: "far",
    city: "Jaipur",
    coordinates: { latitude: 27.05, longitude: 75.72 },
  },
  {
    id: "near",
    city: "Jaipur",
    coordinates: { latitude: 26.86, longitude: 75.72 },
  },
  { id: "no-pin", city: "Jaipur" },
  { id: "invalid-pin", coordinates: { latitude: null, longitude: null } },
  { id: "closest", coordinates: { ...origin } },
];
test("Haversine returns zero at the same point and a known equator distance", () => {
  assert.equal(distanceKm(origin, origin), 0);
  assert.ok(
    Math.abs(
      distanceKm({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 }) -
        111.195,
    ) < 0.01,
  );
});
test("radius results exclude far and unpinned properties and sort nearest first", () => {
  const result = nearbyProperties(homes, origin, 10);
  assert.deepEqual(
    result.map((p) => p.id),
    ["closest", "near"],
  );
  assert.ok(result[1].distanceKm > 1 && result[1].distanceKm < 2);
  assert.equal(homes[1].distanceKm, undefined);
});

test("property recommendations measure from the listing and fall back only to its locality", () => {
  const listing = {
    id: "opened",
    purpose: "buy",
    locality: "Vaishali Nagar",
    city: "Jaipur",
    state: "Rajasthan",
    coordinates: origin,
  };
  const local = {
    ...listing,
    id: "local",
    coordinates: null,
    locality: "vaishali  nagar",
  };
  const city = {
    ...listing,
    id: "city",
    coordinates: null,
    locality: "Sanganer",
  };
  const candidates = [
    listing,
    city,
    local,
    { ...local, id: "different-city", city: "Ajmer" },
    { ...local, id: "draft", publicationStatus: "draft" },
    { ...listing, id: "far", coordinates: { ...origin, latitude: 27.05 } },
    { ...listing, id: "near", coordinates: { ...origin, latitude: 26.88 } },
    { ...listing, id: "closest", coordinates: { ...origin, latitude: 26.86 } },
    { ...listing, id: "rent", purpose: "rent" },
  ];
  const nearby = nearbyListingRecommendations(candidates, listing);
  assert.equal(nearby.byDistance, true);
  assert.deepEqual(
    nearby.listings.map(({ id }) => id),
    ["closest", "near"],
  );
  assert.ok(nearby.listings[0].distanceKm < nearby.listings[1].distanceKm);
  assert.deepEqual(
    nearbyListingRecommendations(
      [candidates.find(({ id }) => id === "far"), local],
      listing,
    ).listings,
    [local],
  );

  const legacy = { ...listing, coordinates: null };
  assert.deepEqual(nearbyListingRecommendations([city, local], legacy), {
    byDistance: false,
    listings: [local],
  });
  assert.deepEqual(nearbyListingRecommendations([city], legacy), {
    byDistance: false,
    listings: [],
  });
});

test("nearby results reject copied source labels and remote Mumbai pins, while genuine Mumbai searches still work", () => {
  const listings = [
    {
      id: "copied-mumbai-text",
      locality: "In Charni Road, Mumbai South | Source: Maharashtra Govt.",
      city: "Jaipur Municipal Corporation",
      state: "Rajasthan",
      coordinates: { ...origin },
    },
    {
      id: "near-jaipur",
      locality: "Patrakar Colony",
      city: "Jaipur",
      state: "Rajasthan",
      coordinates: { ...origin },
    },
    {
      id: "remote-mumbai",
      locality: "Charni Road",
      city: "Mumbai",
      state: "Maharashtra",
      coordinates: { latitude: 18.952, longitude: 72.818 },
    },
    {
      id: "draft",
      locality: "Mansarovar",
      city: "Jaipur",
      coordinates: { ...origin },
      publicationStatus: "draft",
    },
  ];
  assert.deepEqual(
    nearbyProperties(listings, origin, 10).map((p) => p.id),
    ["near-jaipur"],
  );
  assert.deepEqual(
    nearbyLocalities(listings, origin, 10).map((p) => p.locality),
    ["Patrakar Colony"],
  );
  assert.deepEqual(
    nearbyProperties(listings, { latitude: 18.952, longitude: 72.818 }, 10).map(
      (p) => p.id,
    ),
    ["remote-mumbai"],
  );
});
test("expanding radius includes farther properties", () => {
  assert.deepEqual(
    nearbyProperties(homes, origin, 25).map((p) => p.id),
    ["closest", "near", "far"],
  );
});
test("missing location and invalid radii never return unrelated properties", () => {
  assert.deepEqual(nearbyProperties(homes, null, 10), []);
  for (const radius of [0, -10, NaN, 101])
    assert.deepEqual(nearbyProperties(homes, origin, radius), []);
});
test("invalid listing coordinates are excluded without treating null as zero", () => {
  assert.equal(validCoordinates({ latitude: null, longitude: null }), false);
  assert.equal(validCoordinates({ latitude: "0", longitude: "0" }), false);
  assert.equal(
    distanceKm(origin, { latitude: Infinity, longitude: 75 }),
    Infinity,
  );
});
test("nearby origin stays in memory and is protected against caller mutation", () => {
  setNearbyOrigin(origin);
  const copy = getNearbyOrigin();
  copy.latitude = 0;
  assert.deepEqual(getNearbyOrigin(), origin);
  assert.throws(
    () => setNearbyOrigin({ latitude: 91, longitude: 0 }),
    /Invalid/,
  );
});

test("changing the device location refreshes mounted results and allows unsubscribing", () => {
  let updates = 0;
  let latest;
  const unsubscribe = subscribeNearbyOrigin(() => {
    updates++;
    latest = getNearbyOrigin();
  });
  setNearbyOrigin({ latitude: 19.076, longitude: 72.8777 });
  assert.deepEqual(latest, { latitude: 19.076, longitude: 72.8777 });
  assert.equal(updates, 1);
  unsubscribe();
  setNearbyOrigin(origin);
  assert.equal(updates, 1);
});

test("current location replaces stale city filters without putting coordinates in the URL", () => {
  const url = nearbySearchUrl(
    "location=Jaipur&query=Mansarovar&purpose=rent&types=Apartment,Villa&bhk=2&budget=30000&radius=25&latitude=19.076&longitude=72.8777",
  );
  const params = new URL(url, "https://example.test").searchParams;
  assert.equal(params.get("nearby"), "true");
  assert.equal(params.get("radius"), "25");
  assert.equal(params.get("purpose"), "rent");
  assert.equal(params.get("types"), "Apartment,Villa");
  assert.equal(params.get("bhk"), "2");
  assert.equal(params.get("budget"), "30000");
  for (const key of ["location", "query", "latitude", "longitude"])
    assert.equal(params.has(key), false);
  assert.equal(
    new URL(
      nearbySearchUrl("radius=999"),
      "https://example.test",
    ).searchParams.get("radius"),
    "10",
  );
});

test("nearby areas come from pinned listings within the radius, are unique and sorted nearest first", () => {
  const listings = [
    {
      locality: "Narayan Vihar",
      city: "Jaipur",
      coordinates: { latitude: 26.86, longitude: 75.72 },
    },
    { locality: "Patrakar Colony", city: "Jaipur", coordinates: { ...origin } },
    {
      locality: "patrakar colony",
      city: "Jaipur",
      coordinates: { latitude: 26.851, longitude: 75.72 },
    },
    { locality: "Mansarovar", city: "Jaipur" },
    {
      locality: "Far away",
      city: "Jaipur",
      coordinates: { latitude: 27.5, longitude: 75.72 },
    },
  ];
  const areas = nearbyLocalities(listings, origin, 5);
  assert.deepEqual(
    areas.map((area) => area.locality),
    ["Patrakar Colony", "Narayan Vihar"],
  );
  assert.equal(areas[0].distanceKm, 0);
  assert.ok(areas[1].distanceKm > 1);
  assert.deepEqual(nearbyLocalities(listings, null, 5), []);
});

test("detected area names are copied safely and cleared when a new position has no name", () => {
  setNearbyOrigin({
    ...origin,
    place: {
      locality: "Patrakar Colony",
      city: "Jaipur",
      label: "Patrakar Colony, Jaipur",
    },
  });
  const copy = getNearbyOrigin();
  copy.place.label = "Changed";
  assert.equal(getNearbyOrigin().place.label, "Patrakar Colony, Jaipur");
  setNearbyOrigin({ latitude: 19.076, longitude: 72.8777 });
  assert.equal(getNearbyOrigin().place, undefined);
  setNearbyOrigin(origin);
});
