import { distanceKm, validCoordinates } from "./nearby.js";
import { filterProperties, matchesSearch, normalizeSearch } from "./search.js";

const key = (value) => normalizeSearch(value);
const positive = (value) =>
  Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : null;
const available = (property) =>
  property &&
  typeof property.id === "string" &&
  !property.sample &&
  !["draft", "archived"].includes(property.publicationStatus) &&
  !["sold", "rented", "paused"].includes(property.availability);
const byId = (a, b) => a.id.localeCompare(b.id);

export function relatedProperties(
  properties,
  { query = {}, listing = null, origin = null, limit = 12 } = {},
) {
  const q =
    typeof query === "string"
      ? Object.fromEntries(new URLSearchParams(query))
      : query || {};
  const inventory = [
    ...new Map(
      properties.filter(available).map((property) => [property.id, property]),
    ).values(),
  ];
  const text = String(q.location || q.query || "").trim();
  const words = ` ${key(text)} `;
  const contains = (value) =>
    Boolean(key(value)) && words.includes(` ${key(value)} `);
  const textMatches = text
    ? inventory.filter((property) => matchesSearch(property, text))
    : [];
  const bestPlace = (field, predicate = () => true) =>
    inventory
      .filter((property) => contains(property[field]) && predicate(property))
      .sort(
        (a, b) => key(b[field]).length - key(a[field]).length || byId(a, b),
      )[0];
  const stateMatch = bestPlace("state");
  const cityMatch = bestPlace(
    "city",
    (property) => !stateMatch || key(property.state) === key(stateMatch.state),
  );
  const localityMatch = bestPlace(
    "locality",
    (property) =>
      (!cityMatch || key(property.city) === key(cityMatch.city)) &&
      (!stateMatch || key(property.state) === key(stateMatch.state)),
  );
  const region = listing || localityMatch || cityMatch || textMatches[0];
  const city = key(region?.city);
  const state = key(region?.state);
  const locality = key(
    listing?.locality ||
      localityMatch?.locality ||
      (!cityMatch ? textMatches[0]?.locality : ""),
  );
  const nearby = q.nearby === "true";
  const purpose = ["buy", "rent"].includes(q.purpose)
    ? q.purpose
    : listing?.purpose || region?.purpose || "buy";
  const radius = nearby
    ? [5, 10, 25, 50, 100].includes(Number(q.radius))
      ? Number(q.radius)
      : 10
    : 25;
  const sameCity = (property) =>
    city &&
    key(property.city) === city &&
    (!state || !property.state || key(property.state) === state);
  const sameLocality = (property) =>
    sameCity(property) && locality && key(property.locality) === locality;
  let anchor = null,
    anchorSource = "none";
  if (listing && validCoordinates(listing.coordinates)) {
    anchor = listing.coordinates;
    anchorSource = "property";
  } else if (nearby && validCoordinates(origin)) {
    anchor = origin;
    anchorSource = "device";
  } else if (!nearby) {
    const pinned = textMatches.find(
      (property) =>
        (!city || sameCity(property)) &&
        (!locality || sameLocality(property)) &&
        validCoordinates(property.coordinates),
    );
    if (pinned) {
      anchor = pinned.coordinates;
      anchorSource = "matching-property";
    }
  }
  const unresolved = !listing && text && !region;
  const baseQuery = {
    ...q,
    purpose,
    query: "",
    location: "",
    type: "",
    types: "",
    bhk: "",
    budget: "",
    minBudget: "",
    nearby: undefined,
  };
  const base = filterProperties(inventory, baseQuery).filter(
    (property) => property.id !== listing?.id,
  );
  const withinRadius = (property) =>
    anchor &&
    validCoordinates(property.coordinates) &&
    distanceKm(anchor, property.coordinates) <= radius;
  const inRegion = (property) => {
    if (nearby && !listing) return Boolean(anchor && withinRadius(property));
    if (unresolved) return false;
    if (city) return Boolean(sameCity(property) || withinRadius(property));
    if (anchor) return Boolean(withinRadius(property));
    return !text;
  };
  const candidates = base.filter(inRegion);
  const types = q.type
    ? [q.type]
    : q.types
      ? String(q.types).split(",").filter(Boolean)
      : [listing?.type || region?.type].filter(Boolean);
  const bhk =
    q.bhk !== undefined && q.bhk !== "" && Number.isInteger(Number(q.bhk))
      ? Number(q.bhk)
      : listing?.bhk > 0
        ? listing.bhk
        : region?.bhk > 0
          ? region.bhk
          : null;
  const maximum = positive(q.budget);
  const minimum = positive(q.minBudget);
  const listingPrice = positive(listing?.price);
  const lower = minimum || (!maximum && listingPrice ? listingPrice * 0.75 : 0);
  const upper =
    maximum || (!minimum && listingPrice ? listingPrice * 1.25 : Infinity);
  const hasBudget = Boolean(maximum || minimum || listingPrice);
  const targetPrice = listingPrice || maximum || minimum;
  const priceGap = (property) =>
    targetPrice && positive(property.price)
      ? Math.abs(Math.log(property.price / targetPrice))
      : 0;
  const score = (property) =>
    (types.includes(property.type) ? 20 : 0) +
    (bhk !== null && property.bhk === bhk ? 10 : 0) +
    (sameLocality(property) ? 6 : 0) -
    priceGap(property) * 4;
  const ranked = (a, b) =>
    score(b) - score(a) ||
    (anchor
      ? distanceKm(anchor, a.coordinates) - distanceKm(anchor, b.coordinates) ||
        0
      : 0) ||
    byId(a, b);
  const cap = Math.max(
    1,
    Math.min(30, Number.isFinite(limit) ? Math.floor(limit) : 12),
  );
  const nearest =
    unresolved || (nearby && !anchor)
      ? []
      : anchor
        ? base
            .filter(withinRadius)
            .map((property) => ({
              ...property,
              distanceKm: distanceKm(anchor, property.coordinates),
            }))
            .sort((a, b) => a.distanceKm - b.distanceKm || ranked(a, b))
            .slice(0, cap)
        : candidates.filter(sameLocality).sort(ranked).slice(0, cap);
  const similar = candidates
    .filter(
      (property) =>
        (!types.length || types.includes(property.type)) &&
        (bhk === null ||
          (Number.isInteger(property.bhk) &&
            Math.abs(property.bhk - bhk) <= 1)),
    )
    .sort(ranked)
    .slice(0, cap);
  const budget = hasBudget
    ? candidates
        .filter(
          (property) =>
            positive(property.price) &&
            property.price >= lower &&
            property.price <= upper &&
            (!types.length || types.includes(property.type)),
        )
        .sort((a, b) => priceGap(a) - priceGap(b) || ranked(a, b))
        .slice(0, cap)
    : [];
  return {
    purpose,
    radius,
    anchorSource,
    contextLabel: [
      purpose === "rent" ? "For rent" : "For sale",
      listing
        ? [listing.locality, listing.city].filter(Boolean).join(", ")
        : nearby
          ? "Near your selected location"
          : region
            ? [localityMatch?.locality, region.city].filter(Boolean).join(", ")
            : text,
      types.join(" / "),
    ]
      .filter(Boolean)
      .join(" · "),
    groups: [
      {
        id: "nearest",
        title: anchor ? "Nearest properties" : "Same locality",
        items: nearest,
        empty:
          nearby && !anchor
            ? "Select your current location to find nearby properties."
            : "No nearby listings with enough location information yet.",
      },
      {
        id: "similar",
        title: "Similar properties",
        items: similar,
        empty:
          "No similar available properties match this location and property type yet.",
      },
      {
        id: "budget",
        title:
          maximum || minimum ? "Within your budget" : "Similar price range",
        items: budget,
        empty: hasBudget
          ? "No available properties in this location and price range yet."
          : "Select a budget to see matching prices.",
      },
    ],
  };
}
