import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { filterProperties } from "../src/search.js";
import { localityInsights } from "../src/marketInsights.js";
import { nearbySearchUrl } from "../src/nearby.js";
import { readSearches, saveSearch } from "../src/searchHistory.js";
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
