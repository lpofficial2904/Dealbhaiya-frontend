let currentOrigin = null;
const originListeners = new Set();

export function validCoordinates(value) {
  return (
    value &&
    typeof value.latitude === "number" &&
    typeof value.longitude === "number" &&
    Number.isFinite(value.latitude) &&
    Number.isFinite(value.longitude) &&
    Math.abs(value.latitude) <= 90 &&
    Math.abs(value.longitude) <= 180
  );
}

export function setNearbyOrigin(position) {
  if (!validCoordinates(position)) throw new Error("Invalid device position.");
  currentOrigin = {
    latitude: position.latitude,
    longitude: position.longitude,
    ...(position.place ? { place: { ...position.place } } : {}),
  };
  originListeners.forEach((listener) => listener());
}

export function getNearbyOrigin() {
  return currentOrigin
    ? {
        ...currentOrigin,
        ...(currentOrigin.place ? { place: { ...currentOrigin.place } } : {}),
      }
    : null;
}

export function subscribeNearbyOrigin(listener) {
  originListeners.add(listener);
  return () => originListeners.delete(listener);
}

export function nearbySearchUrl(query = "") {
  const current = new URLSearchParams(query);
  const filters = new URLSearchParams();
  for (const key of [
    "purpose",
    "type",
    "types",
    "budget",
    "bhk",
    "status",
    "postedBy",
    "project",
    "minBudget",
    "minArea",
    "maxArea",
    "furnishing",
    "bathrooms",
    "amenities",
    "rera",
    "postedWithin",
    "transactionType",
    "developer",
    "advertiser",
    "nearPlaces",
    "placeRadius",
  ]) {
    const value = current.get(key);
    if (value) filters.set(key, value);
  }
  const radius = Number(current.get("radius"));
  filters.set("nearby", "true");
  filters.set(
    "radius",
    [5, 10, 25, 50, 100].includes(radius) ? String(radius) : "10",
  );
  return "/properties?" + filters;
}

export function distanceKm(from, to) {
  if (!validCoordinates(from) || !validCoordinates(to)) return Infinity;
  const radians = (n) => (n * Math.PI) / 180;
  const lat = radians(to.latitude - from.latitude);
  const lon = radians(to.longitude - from.longitude);
  const a =
    Math.sin(lat / 2) ** 2 +
    Math.cos(radians(from.latitude)) *
      Math.cos(radians(to.latitude)) *
      Math.sin(lon / 2) ** 2;
  return (
    6371.0088 *
    2 *
    Math.atan2(Math.sqrt(Math.min(1, a)), Math.sqrt(Math.max(0, 1 - a)))
  );
}

export function nearbyProperties(properties, origin, radiusKm = 10) {
  if (
    !validCoordinates(origin) ||
    !Number.isFinite(radiusKm) ||
    radiusKm <= 0 ||
    radiusKm > 100
  )
    return [];
  return properties
    .filter(
      (p) =>
        validCoordinates(p.coordinates) &&
        !["draft", "archived"].includes(p.publicationStatus) &&
        ![p.locality, p.city, p.state].some(
          (value) =>
            typeof value === "string" &&
            /[|<>]|\bsource\s*:|https?:\/\//i.test(value),
        ),
    )
    .map((p) => ({ ...p, distanceKm: distanceKm(origin, p.coordinates) }))
    .filter((p) => p.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

const placeKey = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

export function nearbyListingRecommendations(properties, listing) {
  const candidates = properties.filter(
    (item) =>
      item.id !== listing.id &&
      item.purpose === listing.purpose &&
      !["draft", "archived"].includes(item.publicationStatus),
  );
  const nearest = nearbyProperties(candidates, listing.coordinates);
  if (nearest.length)
    return {
      listings: nearest.slice(0, 4),
      byDistance: true,
    };

  const city = placeKey(listing.city);
  const state = placeKey(listing.state);
  const locality = placeKey(listing.locality);
  const hasPin = validCoordinates(listing.coordinates);
  const sameLocality = candidates.filter(
    (item) =>
      city &&
      locality &&
      placeKey(item.city) === city &&
      placeKey(item.locality) === locality &&
      (!state || !item.state || placeKey(item.state) === state) &&
      (!hasPin || !validCoordinates(item.coordinates)),
  );
  return { listings: sameLocality.slice(0, 4), byDistance: false };
}

export function nearbyLocalities(properties, origin, radiusKm = 10) {
  const areas = new Map();
  for (const property of nearbyProperties(properties, origin, radiusKm)) {
    const locality =
      typeof property.locality === "string" ? property.locality.trim() : "";
    const city = typeof property.city === "string" ? property.city.trim() : "";
    if (!locality) continue;
    const key = [locality, city].join("|").toLowerCase().replace(/\s+/g, " ");
    if (!areas.has(key))
      areas.set(key, { locality, city, distanceKm: property.distanceKm });
  }
  return [...areas.values()];
}
