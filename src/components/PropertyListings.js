"use client";

import { useEffect, useState } from "react";
import useWebsite from "../hooks/useWebsite";
import useNearbyLocation from "../hooks/useNearbyLocation";
import PropertySearch from "./PropertySearch";
import { filterProperties } from "../search";
import { readSearches, saveSearch } from "../searchHistory";
import PropertyCard from "./PropertyCard";
import Icon from "./Icon";
import { api, cn } from "../lib";
import { getCurrentLocation } from "../location";
import { setNearbyOrigin, nearbyProperties } from "../nearby";
import { uiClasses } from "../tailwindClasses";
import MarketplaceSearchTools from "./MarketplaceSearchTools";
import PropertyMap from "./PropertyMap";
import RelatedProperties from "./RelatedProperties";

// Shared results UI for homepage searches, listings and saved properties.
export default function PropertyListings({
  properties,
  saved,
  onSave,
  onPost,
  savedOnly,
  query,
  embedded = false,
  onReset,
}) {
  const { site, searchProperties, user } = useWebsite();
  const q = Object.fromEntries(new URLSearchParams(query));
  const nearby = !savedOnly && q.nearby === "true";
  const radius = [5, 10, 25, 50, 100].includes(Number(q.radius))
    ? Number(q.radius)
    : 10;
  const [sort, setSort] = useState("recommended");
  const [view, setView] = useState("grid");
  const origin = useNearbyLocation();
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  let items = filterProperties(properties, q).filter(
    (p) => !savedOnly || saved.includes(p.id),
  );
  if (nearby) items = nearbyProperties(items, origin, radius);
  if (sort !== "recommended")
    items = [...items].sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : sort === "newest"
            ? (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
            : (b.areaUnit && b.areaUnit !== "sqft" ? 0 : b.area) -
              (a.areaUnit && a.areaUnit !== "sqft" ? 0 : a.area),
    );

  useEffect(() => {
    if (savedOnly || !query) return;
    const url = "/properties?" + query;
    const existing = readSearches().find((item) => item.url === url);
    saveSearch({
      url,
      label:
        existing?.label ||
        (new URLSearchParams(query).get("nearby") === "true"
          ? "Near me"
          : new URLSearchParams(query).get("query") ||
            new URLSearchParams(query).get("location") ||
            site.brand.serviceArea) + " properties",
    });
  }, [query, savedOnly, site.brand.serviceArea]);
  useEffect(() => {
    if (!user?.id || savedOnly || !query) return;
    const filters = Object.fromEntries(new URLSearchParams(query));
    api("/account/activity", {
      method: "POST",
      body: JSON.stringify({ kind: "search", filters }),
    }).catch(() => {});
  }, [query, savedOnly, user?.id]);
  async function locate() {
    if (!window.isSecureContext) {
      setError("Use HTTPS or localhost to enable your current location.");
      return;
    }
    setLocating(true);
    setError("");
    try {
      const position = await getCurrentLocation();
      setNearbyOrigin(position);
      if (position.accuracy > 1000)
        setError(
          "Your location is approximate. Enable precise location for closer matches.",
        );
    } catch (err) {
      setError(err.message);
    } finally {
      setLocating(false);
    }
  }
  const title = savedOnly
    ? "Your saved properties"
    : nearby
      ? origin?.place?.label
        ? "Properties near " + origin.place.label
        : "Properties near you"
      : q.query
        ? "Search results for " + q.query
        : q.project
          ? "New projects across " + site.brand.serviceArea
          : (q.purpose === "rent"
              ? "Properties for rent"
              : q.purpose === "buy"
                ? "Properties for sale"
                : "Properties") +
            (q.location
              ? " in " + q.location
              : " across " + site.brand.serviceArea);
  const Heading = embedded ? "h2" : "h1";
  return (
    <div className={embedded ? "inline-property-results" : "page-body"}>
      <section
        className={cn(
          `listing-heading ${propertyListingsClasses.listingHeading} bg-transparent bg-[linear-gradient(115deg,_#edf5ff,_#f8fbff)] border-b`,
          embedded &&
            "bg-white bg-none border-0 pt-0 pb-5 max-[721px]:pt-0 max-[721px]:pb-5",
        )}
      >
        <div
          className={
            embedded
              ? "w-full"
              : "page-container w-[min(1320px,_calc(100%_-_96px))] mx-auto max-[721px]:w-[calc(100%_-_36px)] min-[721px]:max-[1201px]:w-[calc(100%_-_64px)]"
          }
        >
          {!embedded && (
            <span className="eyebrow block text-[11px] tracking-[0.16em] font-extrabold text-brand mb-3 max-[721px]:text-[9px] max-[721px]:tracking-[0.12em] max-[721px]:mb-2">
              YOUR NEXT ADDRESS STARTS HERE
            </span>
          )}
          <Heading
            className={cn(
              "m-0 font-display tracking-[-0.045em] font-extrabold",
              embedded && "text-2xl leading-snug max-[721px]:text-xl",
            )}
          >
            {title}
          </Heading>
          <p className="m-0 leading-[1.7]">
            {savedOnly
              ? "All your favourites, in one place."
              : nearby
                ? "Discover properties within " +
                  radius +
                  " km of your current location."
                : "Discover a space that fits your life."}
          </p>
          {nearby && (
            <div
              className={`nearby-controls ${propertyListingsClasses.nearbyControls}`}
            >
              <label>
                Search within
                <select
                  value={radius}
                  onChange={(e) => {
                    const next = new URLSearchParams(query);
                    next.set("radius", e.target.value);
                    searchProperties("/properties?" + next);
                  }}
                  className="[-webkit-tap-highlight-color:transparent] focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
                >
                  {[5, 10, 25, 50, 100].map((n) => (
                    <option key={n} value={n}>
                      {n} km
                    </option>
                  ))}
                </select>
              </label>
              <button
                className={`button button-outline button-small ${uiClasses.outlineButtonSmall}`}
                onClick={locate}
                disabled={locating}
              >
                <Icon name="pin" size={17} />
                {locating
                  ? "Finding your location..."
                  : origin
                    ? "Update my location"
                    : "Use current location"}
              </button>
            </div>
          )}
          {error && (
            <p
              className="m-0 leading-[1.7] form-error text-[#bd3641] bg-[#fff1f2] bg-none border border-solid border-[#ffdfe2] py-2.5 px-3 rounded-[6px] text-[12px]"
              role="alert"
            >
              {error}
            </p>
          )}
          {!embedded && !savedOnly && (!nearby || origin) && (
            <PropertySearch
              key={query}
              compact
              properties={properties}
              onPost={onPost}
              initial={q}
            />
          )}
        </div>
      </section>
      <section
        className={
          embedded
            ? "w-full"
            : "section py-[68px] max-[721px]:py-10 page-container w-[min(1320px,_calc(100%_-_96px))] mx-auto\nmax-[721px]:w-[calc(100%_-_36px)] min-[721px]:max-[1201px]:w-[calc(100%_-_64px)]"
        }
      >
        {!savedOnly && (
          <a
            href="/assistant"
            className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-bold text-brand"
          >
            <Icon name="mic" size={17} /> Search in Hindi, English or Hinglish
          </a>
        )}
        {q.nearPlaces && (
          <p className="mb-4 rounded-xl bg-blue-50 p-4 text-sm text-navy">
            Near {q.nearPlaces.split(",").join(" and ")} within{" "}
            {q.placeRadius || 3} km, based on distances supplied in listings.
            Missing distance data is excluded.
          </p>
        )}
        <MarketplaceSearchTools query={query} savedOnly={savedOnly} />
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex rounded-xl border border-line bg-slate-50 p-1"
            aria-label="Results display"
          >
            {["grid", "map"].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setView(mode)}
                aria-pressed={view === mode}
                className={cn(
                  "min-h-10 rounded-lg px-4 text-sm font-semibold capitalize",
                  view === mode
                    ? "bg-navy text-white shadow-sm"
                    : "text-slate-600 hover:bg-white",
                )}
              >
                {mode === "grid" ? "Grid view" : "Map view"}
              </button>
            ))}
          </div>
          <a
            href="/compare"
            className="text-sm font-semibold text-brand hover:underline"
          >
            Compare properties
          </a>
          <a
            href="/matches"
            className="text-sm font-semibold text-brand hover:underline"
          >
            Find my property match
          </a>
        </div>
        <div className={`results-bar ${propertyListingsClasses.resultsBar}`}>
          <span aria-live="polite">
            <strong>{items.length}</strong>{" "}
            {items.length === 1 ? "property" : "properties"} found{" "}
            {(embedded || Object.keys(q).length > 0) && (
              <button
                className={`clear-filters ${propertyListingsClasses.clearFilters}`}
                onClick={() =>
                  embedded && onReset
                    ? onReset()
                    : searchProperties("/properties")
                }
              >
                {embedded ? "Back to recommendations" : "Clear filters"}
              </button>
            )}
          </span>
          <label className={`sort-label ${propertyListingsClasses.sortLabel}`}>
            <Icon name="filter" size={17} />
            Sort by
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort properties"
              className="[-webkit-tap-highlight-color:transparent] focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
            >
              <option value="recommended">
                {nearby ? "Nearest first" : "Recommended"}
              </option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="area">Largest area</option>
              <option value="newest">Newest first</option>
            </select>
          </label>
        </div>
        {view === "map" ? (
          <PropertyMap properties={items} />
        ) : (
          <div
            className={
              embedded
                ? "property-grid grid grid-cols-1 gap-4 min-[380px]:grid-cols-2 xl:grid-cols-3"
                : `property-grid ${uiClasses.propertyGrid}`
            }
          >
            {items.map((p) => (
              <PropertyCard
                key={p.id}
                property={p}
                saved={saved.includes(p.id)}
                onSave={onSave}
              />
            ))}
          </div>
        )}
        {!items.length && (
          <div className={`empty-state ${uiClasses.emptyStateCompact}`}>
            <Icon
              name={savedOnly ? "heart" : nearby ? "pin" : "search"}
              size={45}
            />
            <h2 className="m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-brand">
              {savedOnly
                ? "Your shortlist starts with a heart"
                : nearby
                  ? origin
                    ? "No properties nearby yet"
                    : "Find homes around you"
                  : "Let?s open up the search"}
            </h2>
            <p className="m-0 leading-[1.7]">
              {savedOnly
                ? "Tap the heart on a property to save it here."
                : nearby
                  ? origin
                    ? "No map-pinned listings match your filters within " +
                      radius +
                      " km. Try a wider radius."
                    : "Allow location access to see nearby properties."
                  : "No properties match these filters. Try a different locality or a higher budget."}
            </p>
            {nearby && !origin ? (
              <button
                className={`button ${uiClasses.primaryButton}`}
                onClick={locate}
                disabled={locating}
              >
                {locating ? "Finding your location..." : "Use current location"}
              </button>
            ) : (
              <button
                className={`button ${uiClasses.primaryButton}`}
                onClick={() => searchProperties("/properties")}
              >
                Explore all properties
              </button>
            )}
          </div>
        )}
        <p className="mx-0 mb-0 sample-note text-[0.75rem] text-[#8c97a6] mt-4.5 leading-[1.7] max-[721px]:mt-4">
          {nearby
            ? "Nearby results include only listings with a saved map location. Distances are approximate, in a straight line."
            : site.home.text.sampleNote}
        </p>
        {!savedOnly && <RelatedProperties query={query} />}
      </section>
    </div>
  );
}

export function PropertyListingsPage({ savedOnly = false }) {
  const website = useWebsite();
  return (
    <PropertyListings
      key={website.query}
      properties={website.properties}
      saved={website.saved}
      onSave={website.saveProperty}
      onPost={website.postProperty}
      savedOnly={savedOnly}
      query={website.query}
    />
  );
}

// Tailwind utilities used by this component.
const propertyListingsClasses = {
  listingHeading: `border-solid border-b-line py-[44px] max-[721px]:py-[30px] [&_h1]:text-[34px]
max-[721px]:[&_h1]:text-[27px] [&_p]:text-[#7a879a] [&_p]:text-[14px] [&_p]:mt-2
max-[721px]:[&_p]:text-[12px]`,
  nearbyControls: `flex items-center gap-[15px] flex-wrap mt-5 max-[721px]:gap-3 [&_label]:flex [&_label]:gap-2.5
[&_label]:items-center [&_label]:text-[14px] [&_label]:text-[#526c88] [&_select]:border
[&_select]:border-solid [&_select]:border-[#cdddf1] [&_select]:rounded-[7px] [&_select]:p-2.5
[&_select]:bg-white [&_select]:bg-none [&_select]:text-[#244d78] max-[721px]:[&_select]:text-[16px]
[&_+_.form-error]:mt-[15px] max-[721px]:[&_.button]:text-[12px]`,
  resultsBar: `flex justify-between items-center text-[13px] mb-[26px] text-[#6d7d95] gap-5 max-[721px]:items-start
max-[721px]:text-[11px] max-[721px]:gap-[15px] [&_strong]:text-[#122e52]
max-[721px]:[&_.clear-filters]:block max-[721px]:[&_.clear-filters]:mt-2
max-[721px]:[&_.clear-filters]:mx-0 max-[721px]:[&_.clear-filters]:mb-0
max-[721px]:[&_.clear-filters]:text-[10px]`,
  clearFilters: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer border-0
bg-transparent bg-none disabled:opacity-[0.65] disabled:cursor-wait
focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px] inline-flex items-center
gap-[9px] font-bold text-brand hover:underline ml-[15px] text-[12px]`,
  sortLabel: `flex items-center gap-[9px] text-[12px] max-[721px]:gap-1 max-[721px]:text-[0] [&_select]:border
[&_select]:border-solid [&_select]:border-[#dce6f2] [&_select]:rounded-[7px] [&_select]:p-[9px]
[&_select]:bg-white [&_select]:bg-none [&_select]:text-[#36506e] [&_select]:text-[12px]
max-[721px]:[&_select]:p-[7px] max-[721px]:[&_select]:text-[10px] max-[360px]:[&_select]:w-[116px]
min-[360px]:max-[721px]:[&_select]:w-[130px]`,
};
