"use client";

import { useState } from "react";
import useWebsite from "../hooks/useWebsite";
import useNearbyLocation from "../hooks/useNearbyLocation";
import { relatedProperties } from "../relatedProperties";
import { money } from "../lib";
import SiteLink from "./SiteLink";

export default function RelatedProperties({ query, listing = null }) {
  const { properties, lastSearch } = useWebsite();
  const origin = useNearbyLocation();
  const filters = query ?? lastSearch ?? {};
  const hasSearch =
    typeof filters === "string"
      ? Boolean(filters)
      : Object.values(filters).some(Boolean);
  if (!listing && !hasSearch) return null;
  const recommendations = relatedProperties(properties, {
    query: filters,
    listing,
    origin,
  });
  return (
    <section
      aria-label="Related to your search"
      className="mt-8 border-t border-slate-200 bg-white px-5 py-7 sm:mt-12 sm:px-7 sm:py-9"
    >
      <h2 className="text-xl font-bold text-navy">Related to your search</h2>
      <p className="mt-2 text-sm text-slate-500">
        {recommendations.contextLabel}
      </p>
      <div className="mt-7 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
        {recommendations.groups.map((group) => (
          <RecommendationGroup
            key={`${group.id}-${listing?.id || ""}-${JSON.stringify(filters)}`}
            group={group}
            purpose={recommendations.purpose}
          />
        ))}
      </div>
      {recommendations.anchorSource !== "none" && (
        <p className="mt-6 text-xs leading-6 text-slate-500">
          {recommendations.anchorSource === "device"
            ? "Distances are estimated from your selected current location."
            : recommendations.anchorSource === "property"
              ? "Distances are estimated from this property's map pin."
              : "Distances are estimated from a matching listing's map pin."}{" "}
          Nearest options are within {recommendations.radius} km. Distances are
          approximate and measured in a straight line.
        </p>
      )}
    </section>
  );
}

function RecommendationGroup({ group, purpose }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? group.items : group.items.slice(0, 3);
  return (
    <div className="min-w-0">
      <h3 className="text-sm font-semibold text-slate-500">{group.title}</h3>
      {visible.length ? (
        <ul className="mt-4 space-y-4">
          {visible.map((property) => (
            <li key={property.id}>
              <SiteLink
                href={`/property/${encodeURIComponent(property.id)}`}
                className="block text-sm font-semibold leading-6 text-brand hover:underline"
              >
                {property.title}
              </SiteLink>
              <p className="mt-1 text-xs leading-6 text-slate-500">
                {[property.locality, property.city].filter(Boolean).join(", ")}
                {Number.isFinite(property.distanceKm)
                  ? ` · ${property.distanceKm < 1 ? `${Math.round(property.distanceKm * 1000)} m` : `${property.distanceKm.toFixed(1)} km`} away`
                  : ""}
              </p>
              <p className="text-xs leading-6 text-slate-600">
                {property.type}
                {property.bhk > 0 ? ` · ${property.bhk} BHK` : ""}
                {property.price > 0
                  ? ` · ${money(property.price, purpose === "rent")}${purpose === "rent" ? " / month" : ""}`
                  : ""}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm leading-7 text-slate-500">{group.empty}</p>
      )}
      {group.items.length > 3 && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          className="mt-4 min-h-10 cursor-pointer text-sm font-semibold text-brand hover:underline"
        >
          {expanded ? "Show less" : `View ${group.items.length - 3} more`}
        </button>
      )}
    </div>
  );
}
