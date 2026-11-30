import { test } from "node:test";
import assert from "node:assert/strict";
import {
  propertyMatch,
  listingReadiness,
} from "../src/propertyIntelligence.js";

const home = {
  purpose: "buy",
  price: 6000000,
  city: "Jaipur",
  locality: "Mansarovar",
  state: "Rajasthan",
  bhk: 3,
  area: 1400,
  amenities: ["Parking", "Lift", "Gym"],
  image: "one.jpg",
  galleryImages: ["two.jpg", "three.jpg"],
  coordinates: { latitude: 26.8, longitude: 75.8 },
  description: "A detailed home description. ".repeat(7),
  listingContact: { phone: "9876543210" },
};
const brief = {
  purpose: "buy",
  budget: 6500000,
  city: "jaipur",
  bhk: 2,
  minArea: 1200,
  amenities: ["Parking", "Lift"],
};
test("preference scoring explains exact fit, budget trade-offs and missing information", () => {
  assert.equal(propertyMatch(home, brief).score, 100);
  const overBudget = propertyMatch({ ...home, price: 7000000 }, brief);
  assert.equal(overBudget.score, 60);
  assert.equal(
    overBudget.reasons.find((r) => r.label === "Budget").matched,
    false,
  );
  assert.equal(
    propertyMatch(home, { purpose: "buy", budget: 6500000 }).score,
    100,
  );
  assert.equal(propertyMatch(home, { ...brief, purpose: "rent" }).score, 0);
  assert.equal(propertyMatch(home, null).score, null);
  assert.equal(
    propertyMatch({ ...home, amenities: [] }, brief).reasons.find(
      (r) => r.label === "Amenities",
    ).matched,
    false,
  );
});
test("listing readiness checks completeness without treating duplicate photos as coverage", () => {
  assert.equal(listingReadiness(home).score, 100);
  const result = listingReadiness({
    ...home,
    galleryImages: ["one.jpg", "one.jpg"],
    coordinates: { latitude: 99, longitude: 75 },
  });
  assert.equal(
    result.checks.find((r) => r.label === "Photo coverage").complete,
    false,
  );
  assert.equal(
    result.checks.find((r) => r.label === "Map pin").complete,
    false,
  );
});
