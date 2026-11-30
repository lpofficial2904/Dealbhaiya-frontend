const limit = 12;
const storageKey = (accountId) => `dealbhaiya-viewed:${accountId || "guest"}`;

export function readViewedHistory(accountId, storage) {
  try {
    storage ||= globalThis.localStorage;
    const entries = JSON.parse(storage.getItem(storageKey(accountId)) || "[]");
    if (!Array.isArray(entries)) return [];
    return entries
      .filter(
        (entry) =>
          typeof entry?.propertyId === "string" &&
          entry.propertyId.length <= 180 &&
          Number.isFinite(Date.parse(entry.createdAt)),
      )
      .slice(0, limit);
  } catch {
    return [];
  }
}

export function saveViewedHistory(accountId, entries, storage) {
  try {
    storage ||= globalThis.localStorage;
    storage.setItem(
      storageKey(accountId),
      JSON.stringify(entries.slice(0, limit)),
    );
  } catch {
    // Keep the current session's history when browser storage is unavailable.
  }
}

export function mergeViewedHistory(serverViews, deviceViews, properties) {
  const available = new Map(
    properties.map((property) => [property.id, property]),
  );
  const entries = [
    ...deviceViews.map((entry) => ({
      property: available.get(entry.propertyId),
      createdAt: entry.createdAt,
    })),
    ...serverViews.filter((entry) => available.has(entry.property?.id)),
  ]
    .filter(
      (entry) => entry.property && Number.isFinite(Date.parse(entry.createdAt)),
    )
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const unique = new Map();
  for (const entry of entries) {
    if (!unique.has(entry.property.id)) unique.set(entry.property.id, entry);
  }
  return [...unique.values()].slice(0, limit);
}
