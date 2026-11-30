"use client";

import { startTransition, useEffect, useState } from "react";
import useWebsite from "../hooks/useWebsite";
import { api, money } from "../lib";
import { localityInsights } from "../marketInsights";
import SiteLink from "./SiteLink";
import Icon from "./Icon";
import { uiClasses } from "../tailwindClasses";

export default function LocalityInsights() {
  const { properties, site, query, user, openAuth, notify } = useWebsite();
  const params = new URLSearchParams(query);
  const cities = [
    ...new Set(properties.map((p) => p.city).filter(Boolean)),
  ].sort();
  const [chosenCity, setCity] = useState(params.get("city") || site.brand.city);
  const city = cities.includes(chosenCity) ? chosenCity : cities[0] || "";
  const localities = [
    ...new Set(
      properties
        .filter((p) => p.city === city)
        .map((p) => p.locality)
        .filter(Boolean),
    ),
  ].sort();
  const [chosenLocality, setLocality] = useState(params.get("locality") || "");
  const locality = localities.includes(chosenLocality)
    ? chosenLocality
    : localities[0] || "";
  const [purpose, setPurpose] = useState("buy");
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const insight = localityInsights(properties, city, locality, purpose);
  useEffect(() => {
    let active = true;
    startTransition(() => {
      setReviews([]);
      setError("");
    });
    api(`/locality-reviews?${new URLSearchParams({ city, locality })}`)
      .then((data) => {
        if (active) setReviews(data.reviews);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [city, locality, reload]);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = event.currentTarget;
    try {
      await api("/locality-reviews", {
        method: "POST",
        body: JSON.stringify({
          ...Object.fromEntries(new FormData(form)),
          city,
          locality,
        }),
      });
      form.reset();
      setReload((v) => v + 1);
      notify("Your locality review has been saved.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const average = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(
        1,
      )
    : null;
  return (
    <div className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8">
      <div className="rounded-3xl bg-[#10283a] p-6 text-white sm:p-10">
        <p className="text-xs font-bold tracking-[0.18em] text-[#edce9e] uppercase">
          Know your neighbourhood
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
          Locality insights
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-300">
          Explore current asking prices, available homes and community
          experiences before choosing your next address.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["City", city, setCity, cities],
            ["Locality", locality, setLocality, localities],
          ].map(([label, value, setter, options]) => (
            <label key={label} className="grid gap-2 text-sm font-semibold">
              {label}
              <select
                value={value}
                onChange={(e) => setter(e.target.value)}
                className="min-h-12 w-full rounded-lg border border-white/20 bg-white px-3 text-navy"
              >
                {!options.length && (
                  <option value="">No locations available</option>
                )}
                {options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
          ))}
          <label className="grid gap-2 text-sm font-semibold">
            Explore
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="min-h-12 rounded-lg bg-white px-3 text-navy"
            >
              <option value="buy">Buying</option>
              <option value="rent">Renting</option>
            </select>
          </label>
        </div>
      </div>
      <section className="mt-8" aria-label="Locality asking prices">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ["Active listings", String(insight.listings.length)],
            [
              "Median asking price / sq.ft.",
              insight.median == null
                ? "Not enough data"
                : `₹${Math.round(insight.median).toLocaleString("en-IN")}${purpose === "rent" ? " / month" : ""}`,
            ],
            [
              purpose === "rent" ? "Monthly rent range" : "Asking price range",
              insight.minimum == null
                ? "Not enough data"
                : `${money(insight.minimum, purpose === "rent")} – ${money(insight.maximum, purpose === "rent")}`,
            ],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-2xl border border-line bg-white p-5"
            >
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-3 text-xl font-extrabold text-navy">{value}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-500">
          Based on current DealBhaiya listings for {locality}, {city}. Sample
          properties are excluded. These are asking prices across property
          types; historical transaction trends are not available.
        </p>
        <SiteLink
          href={`/properties?${new URLSearchParams({ location: `${locality}, ${city}`, purpose })}`}
          className={`${uiClasses.primaryButton} mt-4`}
        >
          Explore properties in {locality || "this locality"}
        </SiteLink>
      </section>
      <section className="mt-10 grid items-start gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">
            Community reviews{" "}
            {average && (
              <span className="ml-2 text-lg text-amber-600">{average} / 5</span>
            )}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Experiences shared by account holders. Residency is self-reported.
          </p>
          {!reviews.length && (
            <p className="mt-4 rounded-xl bg-slate-50 p-5 text-slate-600">
              No reviews yet. Share what it is like to live here.
            </p>
          )}
          <div className="mt-4 space-y-4">
            {reviews.map((r) => (
              <article key={r.id} className="rounded-xl border border-line p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <strong className="text-navy">{r.name}</strong>
                  <span className="flex items-center gap-1 text-sm font-bold text-amber-700">
                    <Icon name="star" size={15} />
                    {r.rating} / 5
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap text-slate-600">
                  {r.text}
                </p>
                <p className="mt-3 text-xs text-slate-500">
                  {new Date(r.updatedAt).toLocaleDateString("en-IN")}
                </p>
              </article>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-slate-50 p-5">
          <h2 className="text-xl font-bold text-navy">Share your experience</h2>
          <p className="mt-2 text-sm text-slate-500">
            One review per account per locality. Submitting again updates your
            review.
          </p>
          {user ? (
            <form
              key={`${city}-${locality}`}
              onSubmit={submit}
              className="mt-4 grid gap-4"
            >
              <label className="grid gap-2 text-sm font-semibold text-navy">
                Your rating
                <select
                  name="rating"
                  required
                  className="min-h-11 rounded-lg border border-line bg-white px-3"
                >
                  <option value="">Select rating</option>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} / 5
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-navy">
                What is living here like?
                <textarea
                  name="text"
                  required
                  minLength={20}
                  maxLength={1200}
                  rows={5}
                  placeholder="Share your experience of connectivity, daily essentials and neighbourhood life."
                  className="rounded-lg border border-line bg-white p-3 text-sm font-normal"
                />
              </label>
              <label className="flex items-start gap-2 text-sm text-slate-600">
                <input type="checkbox" required className="mt-1" />I have lived
                here and this review reflects my own experience.
              </label>
              <button
                disabled={busy || !locality}
                className={uiClasses.primaryButton}
              >
                {busy ? "Saving..." : "Submit review"}
              </button>
            </form>
          ) : (
            <button
              onClick={() => openAuth()}
              className={`${uiClasses.primaryButton} mt-4`}
            >
              Log in to write a review
            </button>
          )}
          {error && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
