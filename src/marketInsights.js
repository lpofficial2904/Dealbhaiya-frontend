import { hasSquareFootArea } from "./propertyArea.js";
export function localityInsights(properties, city, locality, purpose = "buy") {
  const listings = properties.filter(
    (p) =>
      !p.sample &&
      p.city === city &&
      p.locality === locality &&
      p.purpose === purpose &&
      !["sold", "rented", "paused"].includes(p.availability) &&
      !["draft", "archived"].includes(p.publicationStatus),
  );
  const rates = listings
    .filter(
      (p) =>
        hasSquareFootArea(p) &&
        Number.isFinite(p.price) &&
        p.price > 0 &&
        p.area > 0,
    )
    .map((p) => p.price / p.area)
    .sort((a, b) => a - b);
  const mid = Math.floor(rates.length / 2);
  const median = rates.length
    ? rates.length % 2
      ? rates[mid]
      : (rates[mid - 1] + rates[mid]) / 2
    : null;
  return {
    listings,
    median,
    minimum: listings.length ? Math.min(...listings.map((p) => p.price)) : null,
    maximum: listings.length ? Math.max(...listings.map((p) => p.price)) : null,
  };
}
