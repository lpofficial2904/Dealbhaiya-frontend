const key = "dealbhaiya-recent-searches";
const allowed = new Set([
  "purpose",
  "type",
  "types",
  "query",
  "location",
  "budget",
  "bhk",
  "status",
  "postedBy",
  "project",
  "nearby",
  "radius",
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
]);

export function readSearches(storage) {
  try {
    storage ||= globalThis.localStorage;
    const entries = JSON.parse(storage.getItem(key) || "[]");
    if (!Array.isArray(entries)) return [];
    return entries
      .filter((item) => {
        if (
          typeof item?.url !== "string" ||
          typeof item?.label !== "string" ||
          item.label.length > 220 ||
          !item.url.startsWith("/properties?")
        )
          return false;
        const url = new URL(item.url, "https://dealbhaiya.local");
        return (
          url.pathname === "/properties" &&
          [...url.searchParams.keys()].every((name) => allowed.has(name))
        );
      })
      .slice(0, 8);
  } catch {
    return [];
  }
}

export function saveSearch(entry, storage) {
  const next = [
    { ...entry, createdAt: new Date().toISOString() },
    ...readSearches(storage).filter((item) => item.url !== entry.url),
  ].slice(0, 8);
  try {
    storage ||= globalThis.localStorage;
    storage.setItem(key, JSON.stringify(next));
  } catch {
    /* Search works without browser storage. */
  }
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event("dealbhaiya-search-history"));
  return next;
}

export function clearSearches(storage) {
  try {
    storage ||= globalThis.localStorage;
    storage.removeItem(key);
  } catch {
    /* Storage may be disabled. */
  }
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event("dealbhaiya-search-history"));
}
