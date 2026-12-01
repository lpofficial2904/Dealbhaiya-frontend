"use client";

import { useState } from "react";
import { validCoordinates } from "../nearby";
import { money } from "../lib";
import SiteLink from "./SiteLink";

export default function PropertyMap({ properties }) {
  const [selectedId, setSelectedId] = useState(null);
  const pinned = properties.filter((p) => validCoordinates(p.coordinates));
  const selected = pinned.find((p) => p.id === selectedId) || pinned[0];
  if (!selected)
    return (
      <p className="rounded-xl border border-dashed border-line p-8 text-slate-600">
        These properties do not have map pins yet. Switch to Grid to see all
        results.
      </p>
    );
  const { latitude, longitude } = selected.coordinates;
  const bbox = [
    Math.max(-180, longitude - 0.025),
    Math.max(-90, latitude - 0.018),
    Math.min(180, longitude + 0.025),
    Math.min(90, latitude + 0.018),
  ].join(",");
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${latitude},${longitude}`;
  return (
    <section
      aria-label="Properties on map"
      className="overflow-hidden rounded-2xl border border-line bg-white"
    >
      <div className="grid lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="max-h-64 overflow-y-auto border-b border-line lg:max-h-[520px] lg:border-r lg:border-b-0">
          {pinned.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              aria-pressed={p.id === selected.id}
              className={`flex w-full gap-3 border-b border-line p-4 text-left transition-colors hover:bg-blue-50 ${p.id === selected.id ? "bg-blue-50 ring-1 ring-inset ring-blue-200" : "bg-white"}`}
            >
              <img
                src={p.image}
                alt=""
                loading="lazy"
                className="h-20 w-20 shrink-0 rounded-lg object-cover"
              />
              <span className="min-w-0">
                <strong className="block text-sm text-navy">
                  {money(p.price, p.purpose === "rent")}
                  {p.purpose === "rent" ? " / month" : ""}
                </strong>
                <span className="mt-1 block text-sm text-slate-700">
                  {p.title}
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  {p.locality}, {p.city}
                  {p.sample ? " · Sample" : ""}
                </span>
              </span>
            </button>
          ))}
        </div>
        <div className="min-w-0">
          <iframe
            key={mapUrl}
            title={`Map location of ${selected.title}`}
            src={mapUrl}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-[340px] w-full border-0 sm:h-[420px] lg:h-[440px]"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="text-sm font-bold text-navy">{selected.title}</p>
              <p className="mt-1 text-sm text-slate-600">
                Map pin provided with the listing.
              </p>
            </div>
            <SiteLink
              href={`/property/${selected.id}`}
              className="rounded-lg bg-navy px-4 py-3 text-sm font-bold text-white"
            >
              View property
            </SiteLink>
          </div>
        </div>
      </div>
      <p className="border-t border-line px-4 py-3 text-sm text-slate-500">
        {pinned.length} of {properties.length} results have map pins. Select a
        listing to explore its location on OpenStreetMap.{" "}
        <a
          className="font-semibold text-brand underline"
          href={`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`}
          target="_blank"
          rel="noreferrer"
        >
          Open selected location in Google Maps
        </a>
      </p>
    </section>
  );
}
