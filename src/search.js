export const residentialTypes = [
  ["Apartment", "Flat / Apartment"],
  ["Builder Floor", "Builder Floor"],
  ["Villa", "Independent House / Villa"],
  ["Plot", "Residential Land"],
  ["Studio Apartment", "1 RK / Studio Apartment"],
  ["Farm House", "Farm House"],
  ["Serviced Apartment", "Serviced Apartments"],
  ["Other", "Other"],
];

export function dispatchPropertySearch(path, url, { showInline, navigate }) {
  const params = new URL(url, "https://dealbhaiya.local").searchParams;
  const query = params.toString();
  if (path === "/") {
    showInline({ query, filters: Object.fromEntries(params) });
  } else {
    navigate("/properties" + (query ? "?" + query : ""));
  }
}
export const normalizeSearch = (value) =>
  String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/(\d)\s*bhk/g, "$1 bhk")
    .replace(/\b(apartments|villas|plots|flats|bedrooms)\b/g, (word) =>
      word.slice(0, -1),
    )
    .trim();

export function matchesSearch(property, value) {
  const text = normalizeSearch(
    [
      property.title,
      property.locality,
      property.city,
      property.state,
      property.type,
      property.bhk ? property.bhk + " bhk " + property.bhk + " bedroom" : "",
      property.type === "Apartment"
        ? "flat apartment"
        : property.type === "Villa"
          ? "independent house villa"
          : property.type === "Plot"
            ? "plot land"
            : "",
    ]
      .filter(Boolean)
      .join(" "),
  );
  return normalizeSearch(value)
    .split(" ")
    .filter(Boolean)
    .every((token) => text.includes(token));
}

export function filterProperties(properties, q = {}) {
  const types = q.type
    ? [q.type]
    : q.types
      ? String(q.types).split(",").filter(Boolean)
      : [];
  return properties.filter(
    (p) =>
      (!q.purpose || p.purpose === q.purpose) &&
      (!q.developer ||
        String(p.projectDetails?.developer || "").toLowerCase() ===
          String(q.developer).toLowerCase()) &&
      (!q.advertiser || p.ownerId === q.advertiser) &&
      (!types.length || types.includes(p.type)) &&
      (!q.bhk || p.bhk === Number(q.bhk)) &&
      (!q.budget || p.price <= Number(q.budget)) &&
      (!q.minBudget || p.price >= Number(q.minBudget)) &&
      (!q.minArea ||
        ((!p.areaUnit || p.areaUnit === "sqft") &&
          p.area >= Number(q.minArea))) &&
      (!q.maxArea ||
        ((!p.areaUnit || p.areaUnit === "sqft") &&
          p.area <= Number(q.maxArea))) &&
      (!q.furnishing || p.furnishing === q.furnishing) &&
      (!q.transactionType || p.transactionType === q.transactionType) &&
      (!q.bathrooms || p.bathrooms >= Number(q.bathrooms)) &&
      (q.rera !== "true" || Boolean(p.projectDetails?.reraNumber)) &&
      (!q.postedWithin ||
        Date.parse(p.createdAt) >=
          Date.now() - Number(q.postedWithin) * 86400000) &&
      (!q.amenities ||
        String(q.amenities)
          .split(",")
          .filter(Boolean)
          .every((a) =>
            [...(p.amenities || []), ...(p.topFacilities || [])].some(
              (v) => v.toLowerCase() === a.trim().toLowerCase(),
            ),
          )) &&
      (!q.nearPlaces ||
        String(q.nearPlaces)
          .split(",")
          .filter(Boolean)
          .every((category) =>
            (p.locationAdvantages || []).some(
              (place) =>
                place.category === category &&
                typeof place.distanceKm === "number" &&
                Number.isFinite(place.distanceKm) &&
                place.distanceKm >= 0 &&
                place.distanceKm <=
                  (q.placeRadius == null || q.placeRadius === ""
                    ? 3
                    : Number(q.placeRadius)),
            ),
          )) &&
      (!q.status || p.status === q.status) &&
      (!q.postedBy || (p.postedBy || "Owner") === q.postedBy) &&
      (!q.project || p.status === "Under construction") &&
      (q.nearby === "true" || matchesSearch(p, q.query || q.location || "")),
  );
}

export function searchSuggestions(
  properties,
  value,
  typeOptions = residentialTypes,
) {
  const text = normalizeSearch(value);
  const candidates = [
    ...[
      ...new Set(
        properties.flatMap((p) => [p.locality, p.city]).filter(Boolean),
      ),
    ].map((label) => ({ label, kind: "Locality / City" })),
    ...properties.map((p) => ({ label: p.title, kind: "Property / Project" })),
    ...typeOptions.map(([, label]) => ({ label, kind: "Property type" })),
  ];
  const seen = new Set();
  return candidates
    .filter((item) => {
      const label = normalizeSearch(item.label);
      if (
        !label ||
        seen.has(label) ||
        (text && !text.split(" ").every((token) => label.includes(token)))
      )
        return false;
      seen.add(label);
      return true;
    })
    .slice(0, 7);
}
