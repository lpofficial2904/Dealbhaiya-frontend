"use client";

import { useEffect, useState } from "react";
import useWebsite from "../hooks/useWebsite";
import { api, money, navigate } from "../lib";
import SiteLink from "./SiteLink";
import Icon from "./Icon";
import PropertyCard from "./PropertyCard";

export function SavedSearchDashboard() {
  const { user, revision } = useWebsite();
  const [searches, setSearches] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(null);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    if (!user) return;
    let active = true;
    api("/account/searches")
      .then((data) => {
        if (active) {
          setSearches(data.searches);
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [user, revision, reload]);
  async function manage(search, action) {
    setBusy(search.id);
    setError("");
    try {
      await api(`/account/searches/${search.id}`, {
        method: action === "delete" ? "DELETE" : "PATCH",
      });
      if (action === "delete")
        setSearches((rows) => rows.filter((s) => s.id !== search.id));
      else navigate(`/properties?${new URLSearchParams(search.filters)}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }
  return (
    <section id="search-alerts" className="mt-8 scroll-mt-28">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">
            Saved searches & alerts
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            New matches appear here when listings are published. Alerts are in
            your account.
          </p>
        </div>
        <button
          onClick={() => setReload((v) => v + 1)}
          className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-brand"
        >
          Refresh matches
        </button>
      </div>
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {!searches ? (
        <p className="text-sm text-slate-500">Loading saved searches...</p>
      ) : !searches.length ? (
        <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600">
          Save a search from property results to keep your filters and see new
          matches.{" "}
          <SiteLink href="/properties" className="font-semibold text-brand">
            Find properties
          </SiteLink>
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {searches.map((s) => (
            <article
              key={s.id}
              className="rounded-2xl border border-line bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-bold text-navy">{s.name}</h3>
                {s.newCount > 0 && (
                  <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                    {s.newCount} new
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {s.matchCount} active{" "}
                {s.matchCount === 1 ? "property" : "properties"} match your
                filters.
              </p>
              <ul className="mt-3 space-y-2">
                {s.matches.slice(0, 3).map((p) => (
                  <li key={p.id} className="text-sm">
                    <SiteLink
                      href={`/property/${p.id}`}
                      className="font-semibold text-brand hover:underline"
                    >
                      {p.title}
                    </SiteLink>
                    <span className="mt-0.5 block text-slate-500">
                      {p.locality} · {money(p.price, p.purpose === "rent")}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-4">
                <button
                  disabled={busy === s.id}
                  onClick={() => manage(s, "view")}
                  className="min-h-10 rounded-lg bg-navy px-4 text-sm font-bold text-white disabled:opacity-50"
                >
                  View matches
                </button>
                <button
                  disabled={busy === s.id}
                  onClick={() => manage(s, "delete")}
                  className="min-h-10 text-sm font-semibold text-red-700 disabled:opacity-50"
                >
                  Remove search
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export function EnquiryStatus({ enquiry, owner, onUpdate }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const visit = enquiry.kind === "visit";
  const status = enquiry.status || "new";
  const ownerTransitions = {
    requested: ["confirmed", "declined"],
    confirmed: ["completed", "cancelled"],
  };
  const options = visit
    ? owner
      ? ownerTransitions[status] || []
      : ["requested", "confirmed"].includes(status)
        ? ["cancelled"]
        : []
    : owner
      ? ["new", "contacted", "closed"].filter((v) => v !== status)
      : [];
  async function update(next) {
    setBusy(true);
    setError("");
    try {
      const result = await api(`/enquiries/${enquiry.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      onUpdate(result.enquiry);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      className="mt-3 rounded-lg border border-line bg-slate-50 p-3"
      aria-label={visit ? "Site visit status" : "Enquiry status"}
    >
      {visit && (
        <p className="mb-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-navy">
          <Icon name="calendar" size={16} />
          Site visit:{" "}
          {new Date(`${enquiry.visitDate}T00:00:00+05:30`).toLocaleDateString(
            "en-IN",
            {
              timeZone: "Asia/Kolkata",
              day: "numeric",
              month: "short",
              year: "numeric",
            },
          )}{" "}
          · {enquiry.visitSlot} IST
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-full border border-line bg-white px-3 py-1 text-xs font-bold text-navy capitalize">
          {status}
        </span>
        {options.map((v) => (
          <button
            key={v}
            disabled={busy}
            onClick={() => update(v)}
            className="min-h-9 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-brand capitalize disabled:opacity-50"
          >
            {v === "cancelled"
              ? "Cancel visit"
              : v === "confirmed"
                ? "Confirm visit"
                : v === "declined"
                  ? "Decline visit"
                  : v === "completed"
                    ? "Mark completed"
                    : `Mark ${v}`}
          </button>
        ))}
      </div>
      {visit && status === "requested" && (
        <p className="mt-2 text-xs text-slate-600">
          Requested time is subject to the owner’s confirmation.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}

export function RecentAccountActivity({ searches, views }) {
  return (
    <section
      aria-label="Your browsing activity"
      className="mb-8 grid gap-5 lg:grid-cols-2"
    >
      <div className="rounded-2xl border border-line bg-white p-5">
        <h2 className="!mt-0 font-display text-xl font-extrabold text-navy">
          Recent searches
        </h2>
        {!searches.length && (
          <p className="text-sm text-slate-500">
            Your searches after login will appear here.
          </p>
        )}
        <ul className="max-h-80 space-y-2 overflow-y-auto">
          {searches.map((search) => (
            <li key={search.url}>
              <SiteLink
                href={search.url}
                className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-navy no-underline hover:bg-[#faf3e5]"
              >
                <Icon name="search" size={18} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">
                    {(search.filters.nearby === "true" && "Near me") ||
                      search.filters.query ||
                      search.filters.location ||
                      "Property search"}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {[
                      search.filters.purpose === "rent"
                        ? "For rent"
                        : "For sale",
                      search.filters.type || search.filters.types,
                      search.filters.bhk && `${search.filters.bhk} BHK`,
                      search.filters.budget &&
                        `Up to ${money(Number(search.filters.budget))}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  <time
                    className="mt-1 block text-xs text-slate-500"
                    dateTime={search.createdAt}
                  >
                    {new Date(search.createdAt).toLocaleString("en-IN")}
                  </time>
                </span>
              </SiteLink>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl border border-line bg-white p-5">
        <h2 className="!mt-0 font-display text-xl font-extrabold text-navy">
          Recently viewed properties
        </h2>
        {!views.length && (
          <p className="text-sm text-slate-500">
            Properties you open after login will appear here.
          </p>
        )}
        <ul className="max-h-80 space-y-2 overflow-y-auto">
          {views.map(({ property, createdAt }) => (
            <li key={property.id}>
              <SiteLink
                href={`/property/${property.id}`}
                className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-navy no-underline hover:bg-[#faf3e5]"
              >
                <img
                  src={property.image}
                  alt=""
                  width="64"
                  height="64"
                  loading="lazy"
                  className="size-16 shrink-0 rounded-lg object-cover"
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">
                    {property.title}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {[property.locality, property.city]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                  <span className="block text-sm font-bold text-[#946b2b]">
                    {money(property.price, property.purpose === "rent")}
                  </span>
                  <time
                    className="block text-xs text-slate-500"
                    dateTime={createdAt}
                  >
                    {new Date(createdAt).toLocaleString("en-IN")}
                  </time>
                </span>
              </SiteLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function RecentlyViewed({ excludeId }) {
  const { viewedIds, properties, saved, saveProperty } = useWebsite();
  const items = viewedIds
    .filter((id) => id !== excludeId)
    .map((id) => properties.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, 3);
  if (!items.length) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-4 font-display text-2xl font-extrabold text-navy">
        Recently viewed
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <PropertyCard
            key={p.id}
            property={p}
            saved={saved.includes(p.id)}
            onSave={saveProperty}
          />
        ))}
      </div>
    </section>
  );
}
