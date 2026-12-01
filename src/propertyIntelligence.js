const same = (a, b) =>
  String(a || "")
    .trim()
    .toLowerCase() ===
  String(b || "")
    .trim()
    .toLowerCase();

export function propertyMatch(property, preferences) {
  if (!preferences) return { score: null, reasons: [] };
  if (property.purpose !== preferences.purpose)
    return {
      score: 0,
      reasons: [
        {
          label: "Listing purpose",
          matched: false,
          detail: "Different from your buy/rent preference",
        },
      ],
    };
  const reasons = [];
  const add = (label, weight, matched, detail) =>
    reasons.push({ label, weight, matched, detail });
  if (Number(preferences.budget) > 0)
    add(
      "Budget",
      40,
      property.price <= Number(preferences.budget),
      property.price <= Number(preferences.budget)
        ? "Within your maximum asking-price budget"
        : "Asking price exceeds your budget",
    );
  if (preferences.city?.trim())
    add(
      "City",
      20,
      same(property.city, preferences.city),
      property.city || "City not provided",
    );
  if (preferences.bhk !== "" && preferences.bhk != null)
    add(
      "Bedrooms",
      20,
      property.bhk >= Number(preferences.bhk),
      property.bhk == null
        ? "Bedroom count not provided"
        : `${property.bhk} bedrooms listed`,
    );
  if (Number(preferences.minArea) > 0)
    add(
      "Area",
      10,
      (!property.areaUnit || property.areaUnit === "sqft") &&
        property.area >= Number(preferences.minArea),
      property.area
        ? `${property.area} ${property.areaUnit === "bigha" ? "bigha" : "sq.ft."} listed`
        : "Area not provided",
    );
  if (preferences.amenities?.length) {
    const available = [
      ...(property.amenities || []),
      ...(property.topFacilities || []),
    ];
    const found = preferences.amenities.filter((a) =>
      available.some((b) => same(a, b)),
    );
    add(
      "Amenities",
      10,
      found.length === preferences.amenities.length,
      `${found.length} of ${preferences.amenities.length} requested amenities listed`,
    );
  }
  const total = reasons.reduce((sum, r) => sum + r.weight, 0);
  return {
    score: total
      ? Math.round(
          (reasons.reduce((sum, r) => sum + (r.matched ? r.weight : 0), 0) /
            total) *
            100,
        )
      : null,
    reasons,
  };
}

export function listingReadiness(p) {
  const checks = [
    [
      "Address details",
      Boolean(p.locality && p.city && p.state),
      "Add locality, city and state.",
    ],
    [
      "Map pin",
      Boolean(
        p.coordinates &&
        Number.isFinite(p.coordinates.latitude) &&
        Number.isFinite(p.coordinates.longitude) &&
        Math.abs(p.coordinates.latitude) <= 90 &&
        Math.abs(p.coordinates.longitude) <= 180,
      ),
      "Add the property's map location.",
    ],
    [
      "Photo coverage",
      new Set([p.image, ...(p.galleryImages || [])].filter(Boolean)).size >= 3,
      "Add at least three distinct property photos.",
    ],
    [
      "Description",
      (p.description?.trim().length || 0) >= 150,
      "Describe the property in at least 150 characters.",
    ],
    [
      "Amenities",
      new Set(
        [...(p.amenities || []), ...(p.topFacilities || [])]
          .map((value) => String(value).trim().toLowerCase())
          .filter(Boolean),
      ).size >= 3,
      "List at least three relevant amenities or facilities.",
    ],
    [
      "Contact options",
      Boolean(
        p.listingContact?.phone ||
        p.listingContact?.email ||
        p.listedBy?.phone ||
        p.listedBy?.email,
      ),
      "Add a public contact option or use account enquiries.",
    ],
  ];
  return {
    score: Math.round(
      (checks.filter(([, complete]) => complete).length / checks.length) * 100,
    ),
    checks: checks.map(([label, complete, suggestion]) => ({
      label,
      complete,
      suggestion,
    })),
  };
}

export const diligenceItems = [
  ["ownership", "Reviewed seller / landlord identity and ownership details"],
  ["documents", "Reviewed the property documents I requested"],
  ["visit", "Visited the property in person"],
  ["condition", "Checked condition, measurements and repairs"],
  ["charges", "Clarified price, fees, deposit and ongoing charges"],
  ["utilities", "Checked utilities, access and parking arrangements"],
];
