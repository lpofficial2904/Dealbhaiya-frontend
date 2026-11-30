import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { filterProperties } from "../src/search.js";
import { localityInsights } from "../src/marketInsights.js";
import { nearbySearchUrl } from "../src/nearby.js";
import { readSearches, saveSearch } from "../src/searchHistory.js";
import {
  readViewedHistory,
  saveViewedHistory,
  mergeViewedHistory,
} from "../src/viewHistory.js";

test("recently viewed history survives reload without sharing accounts or guest activity", () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
  };
  const view = { propertyId: "viewed-home", createdAt: "2026-11-30T08:00:00Z" };
  saveViewedHistory("first-user", [view], storage);
  assert.deepEqual(readViewedHistory("first-user", storage), [view]);
  assert.deepEqual(readViewedHistory("other-user", storage), []);
  assert.deepEqual(readViewedHistory(null, storage), []);
  saveViewedHistory(null, [{ ...view, propertyId: "guest-home" }], storage);
  assert.deepEqual(readViewedHistory("first-user", storage), [view]);
  assert.deepEqual(
    readViewedHistory("broken", { getItem: () => "invalid JSON" }),
    [],
  );
  assert.doesNotThrow(() =>
    saveViewedHistory("first-user", [view], {
      setItem: () => {
        throw new Error("Storage disabled");
      },
    }),
  );
});

test("dashboard immediately merges device views with account history, newest first and without unavailable listings", () => {
  const properties = [
    { id: "home-a", title: "Current home title" },
    { id: "home-b" },
  ];
  const server = [
    { property: properties[0], createdAt: "2026-11-29T08:00:00Z" },
  ];
  const device = [
    { propertyId: "home-a", createdAt: "2026-11-30T08:00:00Z" },
    { propertyId: "home-b", createdAt: "2026-11-30T09:00:00Z" },
    { propertyId: "unavailable", createdAt: "2026-11-30T10:00:00Z" },
  ];
  assert.deepEqual(
    mergeViewedHistory([], device, properties).map(
      (entry) => entry.property.id,
    ),
    ["home-b", "home-a"],
  );
  const merged = mergeViewedHistory(server, device, properties);
  assert.equal(merged.length, 2);
  assert.equal(merged[1].createdAt, "2026-11-30T08:00:00Z");
  assert.equal(merged[1].property.title, "Current home title");
  assert.deepEqual(mergeViewedHistory(server, [], properties), server);
});
const require = createRequire(import.meta.url);
const {
  filterProperties: apiFilter,
} = require("../../backend/utils/search.js");
const home = {
  id: "home",
  city: "Jaipur",
  locality: "Mansarovar",
  purpose: "buy",
  type: "Apartment",
  price: 6000000,
  area: 1200,
  bhk: 2,
  bathrooms: 2,
  furnishing: "Semi-furnished",
  transactionType: "Resale",
  amenities: ["Parking", "Lift"],
  projectDetails: { reraNumber: "TEST123" },
  createdAt: new Date().toISOString(),
};
const other = {
  ...home,
  id: "other",
  price: 10000000,
  area: 1400,
  bathrooms: 1,
  furnishing: "Unfurnished",
  amenities: ["Parking"],
  projectDetails: {},
  createdAt: "2000-01-01T00:00:00Z",
};
test("advanced property filters produce the same results in the API and browser", () => {
  const filters = [
    { minBudget: "5000000", budget: "7000000" },
    { minArea: "1100", maxArea: "1300" },
    { bathrooms: "2" },
    { furnishing: "Semi-furnished" },
    { rera: "true" },
    { postedWithin: "7" },
    { amenities: "Parking,Lift" },
    { minBudget: "7000000" },
    { transactionType: "Resale" },
  ];
  for (const q of filters)
    assert.deepEqual(
      filterProperties([home, other], q),
      apiFilter([home, other], q),
    );
  for (const q of filters.slice(0, 7))
    assert.deepEqual(
      filterProperties([home, other], q).map((p) => p.id),
      ["home"],
    );
  assert.equal(filterProperties([home], { bathrooms: "3" }).length, 0);
  assert.equal(
    filterProperties([home], { amenities: "Swimming Pool" }).length,
    0,
  );
});
test("locality insights exclude samples, completed listings and rentals from buy statistics", () => {
  const result = localityInsights(
    [
      home,
      { ...home, id: "second", price: 9600000 },
      { ...home, sample: true, price: 100 },
      { ...home, availability: "sold", price: 100 },
      { ...home, publicationStatus: "draft", price: 100 },
      { ...home, purpose: "rent", price: 20000 },
    ],
    "Jaipur",
    "Mansarovar",
  );
  assert.equal(result.listings.length, 2);
  assert.equal(result.median, 6500);
  assert.equal(result.minimum, 6000000);
  assert.equal(result.maximum, 9600000);
  assert.equal(localityInsights([], "Jaipur", "Mansarovar").median, null);
});
test("nearby URLs and recent searches retain advanced filters without storing coordinates", () => {
  const url = nearbySearchUrl(
    "purpose=buy&minBudget=1000000&minArea=500&furnishing=Furnished&rera=true&latitude=26&longitude=75",
  );
  const params = new URL(url, "https://example.test").searchParams;
  assert.equal(params.get("minBudget"), "1000000");
  assert.equal(params.get("furnishing"), "Furnished");
  assert.equal(params.get("latitude"), null);
  const entries = new Map();
  const storage = {
    getItem: (key) => entries.get(key),
    setItem: (key, value) => entries.set(key, value),
  };
  saveSearch({ url, label: "Nearby furnished homes" }, storage);
  assert.equal(readSearches(storage)[0].url, url);
});
