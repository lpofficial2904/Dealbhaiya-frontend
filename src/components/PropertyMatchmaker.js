"use client";

import { startTransition, useEffect, useState } from "react";
import useWebsite from "../hooks/useWebsite";
import { api, cn } from "../lib";
import { propertyMatch } from "../propertyIntelligence";
import PropertyCard from "./PropertyCard";
import Icon from "./Icon";
import { uiClasses } from "../tailwindClasses";

const input =
  "min-h-12 w-full rounded-lg border border-line bg-white px-3 text-base text-navy focus:outline-2 focus:outline-brand";

export default function PropertyMatchmaker() {
  const { properties, site, saved, saveProperty, user, openAuth, notify } =
    useWebsite();
  const [preferences, setPreferences] = useState({
    purpose: "buy",
    budget: "",
    city: site.brand.city,
    bhk: "",
    minArea: "",
    amenities: [],
  });
  const [applied, setApplied] = useState(null),
    [strictBudget, setStrictBudget] = useState(true),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    if (!user) {
      startTransition(() => {
        setApplied(null);
        setLoading(false);
        setPreferences({
          purpose: "buy",
          budget: "",
          city: site.brand.city,
          bhk: "",
          minArea: "",
          amenities: [],
        });
      });
      return;
    }
    startTransition(() => {
      setLoading(true);
      setError("");
    });
    api("/account/preferences")
      .then((data) => {
        if (active && data.preferences) {
          setPreferences(data.preferences);
          setApplied(data.preferences);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, site.brand.city]);
  const amenities = [
    ...new Set([
      ...preferences.amenities,
      ...properties.flatMap((p) => [
        ...(p.amenities || []),
        ...(p.topFacilities || []),
      ]),
    ]),
  ]
    .sort()
    .slice(0, 24);
  const results = applied
    ? properties
        .filter(
          (p) =>
            p.purpose === applied.purpose &&
            (!strictBudget || p.price <= Number(applied.budget)),
        )
        .map((property) => ({ property, ...propertyMatch(property, applied) }))
        .sort(
          (a, b) => b.score - a.score || a.property.price - b.property.price,
        )
    : [];
  function change(key, value) {
    setPreferences((p) => ({ ...p, [key]: value }));
  }
  function match(event) {
    event.preventDefault();
    setError("");
    setApplied({ ...preferences, amenities: [...preferences.amenities] });
  }
  async function save() {
    if (!user) {
      openAuth();
      return;
    }
    if (
      !Number.isFinite(Number(preferences.budget)) ||
      Number(preferences.budget) <= 0
    ) {
      setError("Enter a positive budget before saving.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const data = await api("/account/preferences", {
        method: "PUT",
        body: JSON.stringify(preferences),
      });
      setApplied(data.preferences);
      notify("Your property preferences are saved to your account.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <header className="rounded-3xl bg-[#10283a] p-6 text-white sm:p-10">
        <p className="text-xs font-bold tracking-[0.18em] text-[#edce9e] uppercase">
          Your priorities. A clearer shortlist.
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
          Find your property match
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
          Tell us what matters. Every match comes with a reason, so you can see
          the fit and the trade-offs before contacting an owner.
        </p>
      </header>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[330px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-line bg-slate-50 p-5">
          <h2 className="text-xl font-bold text-navy">Your property brief</h2>
          {loading && (
            <p className="mt-2 text-sm text-slate-500">
              Loading your saved brief...
            </p>
          )}
          <form onSubmit={match} className="mt-4 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold text-navy">
              Looking to
              <select
                value={preferences.purpose}
                onChange={(e) => change("purpose", e.target.value)}
                className={input}
              >
                <option value="buy">Buy</option>
                <option value="rent">Rent</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold text-navy">
              {preferences.purpose === "rent"
                ? "Maximum monthly rent (₹)"
                : "Maximum asking price (₹)"}
              <input
                type="number"
                min="1"
                max="100000000000"
                required
                value={preferences.budget}
                onChange={(e) => change("budget", e.target.value)}
                placeholder="Enter your budget"
                className={input}
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-navy">
              Preferred city
              <input
                maxLength={80}
                value={preferences.city}
                onChange={(e) => change("city", e.target.value)}
                placeholder="Any city"
                list="match-cities"
                className={input}
              />
              <datalist id="match-cities">
                {[...new Set(properties.map((p) => p.city))]
                  .filter(Boolean)
                  .map((city) => (
                    <option key={city}>{city}</option>
                  ))}
              </datalist>
            </label>
            <label className="grid gap-2 text-sm font-semibold text-navy">
              Minimum bedrooms
              <select
                value={preferences.bhk}
                onChange={(e) => change("bhk", e.target.value)}
                className={input}
              >
                <option value="">No preference</option>
                {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n === 0 ? "Studio / no minimum" : `${n}+ bedrooms`}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold text-navy">
              Minimum area (sq.ft.)
              <input
                type="number"
                min="0"
                max="10000000"
                value={preferences.minArea}
                onChange={(e) => change("minArea", e.target.value)}
                placeholder="No minimum"
                className={input}
              />
            </label>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-navy">
                Preferred amenities (up to 15)
              </legend>
              <div className="max-h-48 space-y-2 overflow-y-auto">
                {amenities.map((a) => (
                  <label
                    key={a}
                    className="flex min-h-8 items-center gap-2 text-sm text-slate-700"
                  >
                    <input
                      type="checkbox"
                      checked={preferences.amenities.includes(a)}
                      disabled={
                        !preferences.amenities.includes(a) &&
                        preferences.amenities.length >= 15
                      }
                      onChange={(e) =>
                        change(
                          "amenities",
                          e.target.checked
                            ? [...preferences.amenities, a]
                            : preferences.amenities.filter((v) => v !== a),
                        )
                      }
                    />
                    {a}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="flex items-start gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={strictBudget}
                onChange={(e) => setStrictBudget(e.target.checked)}
                className="mt-1"
              />
              Only show properties within my budget
            </label>
            <button
              disabled={busy || loading}
              className={uiClasses.primaryButton}
            >
              Find my matches
            </button>
            <button
              type="button"
              disabled={busy || loading}
              onClick={save}
              className={uiClasses.outlineButtonSmall}
            >
              {busy
                ? "Saving..."
                : user
                  ? "Save my property brief"
                  : "Log in to save my brief"}
            </button>
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
          </form>
        </aside>
        <section aria-label="Personal property matches">
          <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-relaxed text-slate-700">
            <strong className="text-navy">How matching works</strong>
            <p className="mt-1">
              Budget 40 points, city 20, bedrooms 20, area 10 and amenities 10.
              Only preferences you enter count; scores are normalised to 100.
              Scores describe fit to your brief, not investment quality or
              verification.
            </p>
          </div>
          {!applied ? (
            <p className="rounded-2xl border border-dashed border-line p-10 text-center text-slate-500">
              Set your budget and priorities to build your shortlist.
            </p>
          ) : (
            <>
              <p
                aria-live="polite"
                className="mb-4 text-sm font-semibold text-navy"
              >
                {results.length} properties ranked for your brief
                {strictBudget
                  ? " · Within budget"
                  : " · Includes properties above budget"}
              </p>
              {!results.length && (
                <p className="rounded-xl bg-slate-50 p-6 text-slate-600">
                  No listings match your purpose and budget yet. Update your
                  brief or turn off the budget limit to explore trade-offs.
                </p>
              )}
              <div className="grid items-start gap-5 sm:grid-cols-2">
                {results.slice(0, 12).map(({ property, score, reasons }) => (
                  <div key={property.id} className="min-w-0">
                    <div className="mb-2 flex items-center justify-between gap-2 px-1">
                      <span className="inline-flex items-center gap-2 rounded-full bg-[#10283a] px-3 py-1.5 text-sm font-bold text-[#edce9e]">
                        <Icon name="check" size={15} />
                        {score}% preference match
                      </span>
                      {property.price > Number(applied.budget) && (
                        <span className="text-xs font-semibold text-amber-800">
                          Above budget
                        </span>
                      )}
                    </div>
                    <PropertyCard
                      property={property}
                      saved={saved.includes(property.id)}
                      onSave={saveProperty}
                    />
                    <details className="mt-2 rounded-lg border border-line p-3">
                      <summary className="cursor-pointer text-sm font-semibold text-brand">
                        Why this match?
                      </summary>
                      <ul className="mt-3 space-y-2">
                        {reasons.map((r) => (
                          <li
                            key={r.label}
                            className={cn(
                              "text-sm",
                              r.matched ? "text-emerald-800" : "text-slate-600",
                            )}
                          >
                            <strong>
                              {r.matched ? "Matches" : "Trade-off"}: {r.label}
                            </strong>
                            <span className="mt-0.5 block text-xs">
                              {r.detail}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </div>
                ))}
              </div>
              {results.length > 12 && (
                <p className="mt-4 text-sm text-slate-500">
                  Showing your top 12 matches. Refine your brief to explore
                  other options.
                </p>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
