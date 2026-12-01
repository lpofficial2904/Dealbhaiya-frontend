"use client";

import useWebsite from "../hooks/useWebsite";
import { money, navigate } from "../lib";
import { areaLabel, hasSquareFootArea } from "../propertyArea";
import SiteLink from "./SiteLink";
import Icon from "./Icon";

const button =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400";

export function CompareTray() {
  const { compareIds, clearCompare, path, properties } = useWebsite();
  const ids = compareIds.filter((id) => properties.some((p) => p.id === id));
  if (!ids.length || path === "/compare") return null;
  return (
    <aside
      aria-label="Property comparison"
      className="fixed inset-x-3 bottom-24 z-40 mx-auto flex max-w-lg flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d7b784]/50 bg-[#10283a] px-4 py-3 text-white shadow-2xl md:bottom-5"
    >
      <p className="text-sm">
        <strong className="text-[#edce9e]">{ids.length} / 3</strong> properties
        selected
      </p>
      <div className="flex gap-2">
        <SiteLink
          href={`/compare?ids=${encodeURIComponent(ids.join(","))}`}
          className={`${button} bg-[#edce9e] text-navy`}
        >
          Compare
        </SiteLink>
        <button
          onClick={clearCompare}
          aria-label="Clear property comparison"
          className={`${button} border border-white/20 px-2`}
        >
          <Icon name="close" size={18} />
        </button>
      </div>
    </aside>
  );
}

export default function PropertyComparison() {
  const { properties, compareIds, query, toggleCompare, enquireProperty } =
    useWebsite();
  const shared = new URLSearchParams(query).get("ids");
  const ids = [...new Set(shared ? shared.split(",") : compareIds)].slice(0, 3);
  const items = ids
    .map((id) => properties.find((p) => p.id === id))
    .filter(Boolean);
  const rows = [
    ["Purpose", (p) => (p.purpose === "rent" ? "Rent" : "Buy")],
    [
      "Asking price",
      (p) =>
        money(p.price, p.purpose === "rent") +
        (p.purpose === "rent" ? " / month" : ""),
    ],
    [
      "Price / sq.ft.",
      (p) =>
        p.area > 0 && hasSquareFootArea(p)
          ? `₹${Math.round(p.price / p.area).toLocaleString("en-IN")}${p.purpose === "rent" ? " / month" : ""}`
          : "Not provided",
    ],
    ["Location", (p) => [p.locality, p.city].filter(Boolean).join(", ")],
    ["Property type", (p) => p.type],
    ["Bedrooms", (p) => (p.bhk ? `${p.bhk} BHK` : "Not applicable")],
    ["Area", (p) => areaLabel(p)],
    ["Bathrooms", (p) => p.bathrooms ?? "Not provided"],
    ["Furnishing", (p) => p.furnishing || "Not provided"],
    ["Possession status", (p) => p.status],
    ["Listed by", (p) => p.postedBy || "Owner"],
    ["Transaction", (p) => p.transactionType || "Not provided"],
    ["RERA number", (p) => p.projectDetails?.reraNumber || "Not provided"],
    [
      "Amenities",
      (p) =>
        [...new Set([...(p.amenities || []), ...(p.topFacilities || [])])].join(
          ", ",
        ) || "Not provided",
    ],
  ];
  function remove(id) {
    if (compareIds.includes(id)) toggleCompare(id);
    navigate(
      `/compare?ids=${encodeURIComponent(ids.filter((v) => v !== id).join(","))}`,
    );
  }
  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <p className="text-sm font-semibold tracking-widest text-brand uppercase">
        Make an informed choice
      </p>
      <h1 className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl">
        Compare properties
      </h1>
      <p className="mt-3 text-slate-600">
        Compare up to three properties side by side. Prices shown are seller
        asking prices.
      </p>
      <SiteLink
        href="/properties"
        className={`${button} my-5 border border-line text-brand`}
      >
        Add properties from search
      </SiteLink>
      {ids.length > items.length && (
        <p
          role="status"
          className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
        >
          Some selected properties are no longer available.
        </p>
      )}
      {!items.length ? (
        <p className="rounded-xl border border-dashed border-line p-8 text-slate-600">
          Select Compare on a property card to start your comparison.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[640px] table-fixed border-collapse text-left text-sm">
            <caption className="sr-only">
              Property features and asking price comparison
            </caption>
            <thead>
              <tr className="bg-slate-50">
                <th
                  scope="col"
                  className="w-40 p-4 align-top font-bold text-navy"
                >
                  Your shortlist
                </th>
                {items.map((p) => (
                  <th
                    scope="col"
                    key={p.id}
                    className="border-l border-line p-4 align-top"
                  >
                    <img
                      src={p.image}
                      alt=""
                      className="mb-3 h-36 w-full rounded-lg object-cover"
                    />
                    <SiteLink
                      href={`/property/${p.id}`}
                      className="font-bold text-navy hover:text-brand"
                    >
                      {p.title}
                    </SiteLink>
                    {p.sample && (
                      <p className="mt-1 text-xs font-normal text-slate-500">
                        Sample listing
                      </p>
                    )}
                    <button
                      onClick={() => remove(p.id)}
                      className="mt-3 block text-sm font-medium text-red-700"
                    >
                      Remove
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, value]) => (
                <tr
                  key={label}
                  className="border-t border-line odd:bg-white even:bg-slate-50/60"
                >
                  <th scope="row" className="p-4 font-semibold text-navy">
                    {label}
                  </th>
                  {items.map((p) => (
                    <td
                      key={p.id}
                      className="border-l border-line p-4 align-top text-slate-600 [overflow-wrap:anywhere]"
                    >
                      {value(p)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-line">
                <th scope="row" className="p-4 font-semibold text-navy">
                  Next step
                </th>
                {items.map((p) => (
                  <td key={p.id} className="border-l border-line p-4">
                    <button
                      disabled={p.sample}
                      onClick={() => enquireProperty(p)}
                      className={`${button} bg-navy text-white disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      {p.sample ? "Sample listing" : "Contact advertiser"}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
