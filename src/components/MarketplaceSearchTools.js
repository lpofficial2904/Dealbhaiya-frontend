"use client";

import { useState } from "react";
import useWebsite from "../hooks/useWebsite";
import { api } from "../lib";
import { uiClasses } from "../tailwindClasses";
import Icon from "./Icon";
import SiteLink from "./SiteLink";

const extraKeys = [
  "minBudget",
  "budget",
  "minArea",
  "maxArea",
  "bathrooms",
  "furnishing",
  "transactionType",
  "postedWithin",
  "rera",
  "amenities",
];
const numericFields = [
  ["minBudget", "Minimum price (₹)"],
  ["budget", "Maximum price (₹)"],
  ["minArea", "Minimum area (sq.ft.)"],
  ["maxArea", "Maximum area (sq.ft.)"],
];
const choices = [
  [
    "bathrooms",
    "Bathrooms",
    [
      ["1", "1+"],
      ["2", "2+"],
      ["3", "3+"],
      ["4", "4+"],
    ],
  ],
  [
    "furnishing",
    "Furnishing",
    ["Unfurnished", "Semi-furnished", "Furnished"].map((v) => [v, v]),
  ],
  [
    "transactionType",
    "Transaction",
    ["New booking", "Resale"].map((v) => [v, v]),
  ],
  [
    "postedWithin",
    "Posted within",
    [
      ["7", "Last 7 days"],
      ["30", "Last 30 days"],
      ["90", "Last 90 days"],
    ],
  ],
];

export default function MarketplaceSearchTools({ query, savedOnly }) {
  const { user, openAuth, searchProperties, notify, revision, properties } =
    useWebsite();
  const q = Object.fromEntries(new URLSearchParams(query));
  const [saving, setSaving] = useState(false);
  const [naming, setNaming] = useState(false);
  const [error, setError] = useState("");
  const amenities = [
    ...new Set(
      properties.flatMap((p) => [
        ...(p.amenities || []),
        ...(p.topFacilities || []),
      ]),
    ),
  ]
    .sort()
    .slice(0, 24);
  if (savedOnly) return null;
  function apply(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (
      (fields.budget && Number(fields.minBudget) > Number(fields.budget)) ||
      (fields.maxArea && Number(fields.minArea) > Number(fields.maxArea))
    ) {
      setError("The maximum must be at least the minimum.");
      return;
    }
    const next = new URLSearchParams(query);
    extraKeys.forEach((key) => next.delete(key));
    for (const [key, value] of Object.entries(fields))
      if (value) next.set(key, value);
    const selected = new FormData(event.currentTarget).getAll("amenities");
    if (selected.length) next.set("amenities", selected.join(","));
    setError("");
    searchProperties(`/properties?${next}`);
  }
  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api("/account/searches", {
        method: "POST",
        body: JSON.stringify({
          name: new FormData(event.currentTarget).get("name"),
          filters: q,
        }),
      });
      setNaming(false);
      notify("Search saved. Check matching property alerts in your account.");
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="mb-6 rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <details className="group w-full">
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-4 font-bold text-navy">
            <span className="flex items-center gap-2">
              <Icon name="filter" size={18} /> Advanced filters{" "}
              {extraKeys.some((k) => q[k]) && (
                <span className="rounded-full bg-blue-50 px-2 py-1 text-xs text-brand">
                  Applied
                </span>
              )}
            </span>
            <span className="text-sm font-medium text-brand group-open:hidden">
              Show filters
            </span>
            <span className="hidden text-sm font-medium text-brand group-open:inline">
              Hide filters
            </span>
          </summary>
          <form
            onSubmit={apply}
            key={`${query}-${revision}`}
            className="mt-4 border-t border-line pt-4"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {numericFields.map(([key, label]) => (
                <label
                  key={key}
                  className="grid gap-2 text-sm font-medium text-slate-700"
                >
                  {label}
                  <input
                    type="number"
                    name={key}
                    min="0"
                    max={key.includes("Area") ? "10000000" : "100000000000"}
                    defaultValue={q[key] || ""}
                    placeholder="Any"
                    className="min-h-11 w-full rounded-lg border border-line px-3 focus:outline-2 focus:outline-brand"
                  />
                </label>
              ))}
              {choices.map(([key, label, options]) => (
                <label
                  key={key}
                  className="grid gap-2 text-sm font-medium text-slate-700"
                >
                  {label}
                  <select
                    name={key}
                    defaultValue={q[key] || ""}
                    className="min-h-11 w-full rounded-lg border border-line px-3 focus:outline-2 focus:outline-brand"
                  >
                    <option value="">Any</option>
                    {options.map(([value, text]) => (
                      <option key={value} value={value}>
                        {text}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <label className="mt-4 flex min-h-10 items-center gap-2 text-sm text-navy">
              <input
                type="checkbox"
                name="rera"
                value="true"
                defaultChecked={q.rera === "true"}
              />{" "}
              RERA registration number provided
            </label>
            {!!amenities.length && (
              <fieldset className="mt-3">
                <legend className="mb-2 text-sm font-bold text-navy">
                  Must-have amenities
                </legend>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {amenities.map((a) => (
                    <label
                      key={a}
                      className="flex min-h-8 items-center gap-2 text-sm text-slate-600"
                    >
                      <input
                        type="checkbox"
                        name="amenities"
                        value={a}
                        defaultChecked={q.amenities?.split(",").includes(a)}
                      />
                      {a}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <button className={`${uiClasses.primaryButton} mt-4`}>
              Apply filters
            </button>
          </form>
        </details>
        <div className="flex w-full flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <p className="text-sm text-slate-600">
            Keep track of new properties matching your search.
          </p>
          <button
            type="button"
            onClick={() => (user ? setNaming(!naming) : openAuth())}
            disabled={q.nearby === "true"}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line px-4 text-sm font-bold text-brand disabled:opacity-50"
          >
            <Icon name="heart" size={17} /> Save search & alerts
          </button>
        </div>
        {q.nearby === "true" && (
          <p className="text-sm text-slate-500">
            For saved alerts, choose a city or locality. GPS searches stay on
            your device.
          </p>
        )}
        {naming && (
          <form onSubmit={save} className="flex w-full flex-wrap gap-3">
            <label className="flex-1 text-sm font-medium text-navy">
              Search name
              <input
                name="name"
                required
                minLength={2}
                maxLength={80}
                defaultValue={`${q.location || q.query || "My"} ${q.purpose === "rent" ? "rental" : "property"} search`}
                className="mt-2 min-h-11 w-full rounded-lg border border-line px-3"
              />
            </label>
            <button
              disabled={saving}
              className={`${uiClasses.primaryButton} self-end`}
            >
              {saving ? "Saving..." : "Save search"}
            </button>
            <SiteLink
              href="/account"
              className="self-end py-3 text-sm text-brand"
            >
              My alerts
            </SiteLink>
          </form>
        )}
        {error && (
          <p role="alert" className="w-full text-sm text-red-700">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
