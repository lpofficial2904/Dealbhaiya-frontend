"use client";

import { useEffect, useRef, useState } from "react";
import useWebsite from "../hooks/useWebsite";
import { api } from "../lib";
import { filterProperties } from "../search";
import { createSpeechSearch } from "../speechSearch";
import PropertyCard from "./PropertyCard";
import Icon from "./Icon";
import SiteLink from "./SiteLink";
import { uiClasses } from "../tailwindClasses";

const example =
  "Mujhe Jaipur mein 50 lakh ke andar 3 BHK chahiye, school aur hospital ke paas.";
const placeOptions = [
  "School",
  "Hospital",
  "Metro Station",
  "Shopping Mall",
  "Airport",
  "Railway Station",
];
const field =
  "min-h-11 w-full rounded-lg border border-line bg-white px-3 text-base text-navy focus:outline-2 focus:outline-brand";

export default function PropertySearchAssistant() {
  const { properties, saved, saveProperty, site, searchProperties } =
    useWebsite();
  const [text, setText] = useState(""),
    [language, setLanguage] = useState("hi-IN"),
    [status, setStatus] = useState("idle"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [parsed, setParsed] = useState(null),
    [filters, setFilters] = useState(null),
    [showResults, setShowResults] = useState(false);
  const speech = useRef(null),
    requestId = useRef(0),
    mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    const requestCounter = requestId;
    return () => {
      mounted.current = false;
      requestCounter.current++;
      speech.current?.dispose();
    };
  }, []);
  function updateText(value) {
    requestId.current++;
    setBusy(false);
    setText(value);
    setParsed(null);
    setFilters(null);
    setShowResults(false);
    setError("");
  }
  function listen() {
    if (status === "listening" || status === "starting") {
      speech.current?.stop();
      return;
    }
    setError("");
    if (!window.isSecureContext) {
      setError(
        "Use HTTPS or localhost for microphone access. Typing is always available.",
      );
      return;
    }
    try {
      speech.current?.dispose();
      speech.current = createSpeechSearch(
        window.SpeechRecognition || window.webkitSpeechRecognition,
        {
          language,
          onText: updateText,
          onStatus: setStatus,
          onError: setError,
        },
      );
      speech.current.start();
    } catch (e) {
      setStatus("idle");
      setError(
        e.message || "Voice search could not start. Please type your request.",
      );
    }
  }
  async function interpret(event) {
    event.preventDefault();
    if (busy) return;
    speech.current?.stop();
    const id = ++requestId.current;
    setBusy(true);
    setError("");
    setShowResults(false);
    try {
      const result = await api("/search/interpret", {
        method: "POST",
        body: JSON.stringify({ text }),
      });
      if (!mounted.current || id !== requestId.current) return;
      setParsed(result);
      setFilters({
        purpose: "buy",
        location: "",
        budget: "",
        minBudget: "",
        bhk: "",
        type: "",
        furnishing: "",
        status: "",
        postedBy: "",
        amenities: "",
        nearPlaces: "",
        placeRadius: "3",
        ...result.filters,
      });
    } catch (e) {
      if (mounted.current && id === requestId.current) setError(e.message);
    } finally {
      if (mounted.current && id === requestId.current) setBusy(false);
    }
  }
  function setFilter(key, value) {
    setFilters((f) => ({ ...f, [key]: value }));
    setShowResults(false);
  }
  const items = filters ? filterProperties(properties, filters) : [];
  function search(event) {
    event.preventDefault();
    setError("");
    if (Number(filters.minBudget) > Number(filters.budget) && filters.budget) {
      setError("Maximum budget must be at least your minimum budget.");
      return;
    }
    setShowResults(true);
    api("/market/searches", {
      method: "POST",
      body: JSON.stringify({ filters }),
    }).catch(() => {});
  }
  function searchUrl() {
    return (
      "/properties?" +
      new URLSearchParams(
        Object.entries(filters).filter(
          ([, value]) => value !== "" && value != null,
        ),
      )
    );
  }
  return (
    <div className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8">
      <header className="rounded-3xl bg-[#10283a] p-6 text-white sm:p-10">
        <p className="text-xs font-bold tracking-[0.18em] text-[#edce9e] uppercase">
          Boliye, type kijiye, apna ghar dhoondhiye
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
          AI Property Search Assistant
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
          Hindi, English ya Hinglish mein apni zaroorat batayein. Review the
          filters we understand, then explore matching listings.
        </p>
      </header>
      <section
        className="mt-6 rounded-2xl border border-line bg-white p-5 sm:p-6"
        aria-label="Describe your property search"
      >
        <form onSubmit={interpret} className="grid gap-4">
          <label className="grid gap-2 text-sm font-semibold text-navy">
            Aapko kaisi property chahiye?
            <textarea
              value={text}
              onChange={(e) => updateText(e.target.value)}
              required
              minLength={3}
              maxLength={1000}
              rows={4}
              placeholder={example}
              className="rounded-xl border border-line p-4 text-base leading-relaxed text-navy focus:outline-2 focus:outline-brand"
            />
          </label>
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid gap-2 text-sm font-semibold text-navy">
              Voice language
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                disabled={status !== "idle"}
                className={field}
              >
                <option value="hi-IN">Hindi / Hinglish</option>
                <option value="en-IN">English (India)</option>
              </select>
            </label>
            <button
              type="button"
              onClick={listen}
              disabled={busy}
              aria-pressed={status !== "idle"}
              className={uiClasses.outlineButtonSmall}
            >
              <Icon name="mic" size={18} />
              {status === "starting"
                ? "Starting microphone..."
                : status === "listening"
                  ? "Stop listening"
                  : "Speak your request"}
            </button>
            <button
              disabled={busy || status !== "idle"}
              className={uiClasses.primaryButton}
            >
              {busy ? "Understanding your request..." : "Understand my request"}
            </button>
          </div>
          <p role="status" className="text-sm text-slate-500">
            {status === "listening"
              ? "Listening... Hindi, English ya Hinglish mein boliye."
              : "Voice uses your browser's speech service and may need an internet connection. Typing works without microphone access."}
          </p>
        </form>
        <div className="mt-5 border-t border-line pt-4">
          <p className="mb-2 text-sm font-semibold text-navy">Try a request</p>
          <div className="flex flex-wrap gap-2">
            {[
              example,
              "जयपुर में पचास लाख तक तीन बीएचके फ्लैट, स्कूल और अस्पताल के पास",
              "Rent a furnished 2 BHK in Pune under 30 thousand near a metro station",
            ].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => updateText(value)}
                className="rounded-xl border border-line bg-slate-50 px-3 py-2 text-left text-sm leading-relaxed text-slate-600 hover:bg-blue-50"
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      </section>
      {parsed && filters && (
        <section
          className="mt-6 rounded-2xl border border-line bg-white p-5 sm:p-6"
          aria-label="Review interpreted search filters"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-extrabold text-navy">
              Yeh samajh aaya — review your search
            </h2>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-brand">
              {parsed.mode === "ai" ? "AI interpretation" : "Language demo"}
            </span>
          </div>
          {parsed.mode !== "ai" && (
            <p className="mt-3 text-sm text-slate-600">
              Demo mode recognises common property phrases and numbers. Check
              anything it missed before searching.
            </p>
          )}
          {!!parsed.warnings?.length && (
            <ul className="mt-3 list-disc space-y-1 rounded-xl bg-amber-50 p-4 pl-8 text-sm text-amber-900">
              {parsed.warnings.map((warning, i) => (
                <li key={i}>{warning}</li>
              ))}
            </ul>
          )}
          <form onSubmit={search} className="mt-5 grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="grid gap-2 text-sm font-semibold text-navy">
                Buy or rent
                <select
                  value={filters.purpose}
                  onChange={(e) => setFilter("purpose", e.target.value)}
                  className={field}
                >
                  <option value="buy">Buy</option>
                  <option value="rent">Rent</option>
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-navy">
                City / locality
                <input
                  value={filters.location}
                  maxLength={160}
                  onChange={(e) => setFilter("location", e.target.value)}
                  placeholder="Choose a location"
                  className={field}
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-navy">
                Bedrooms
                <select
                  value={filters.bhk}
                  onChange={(e) => setFilter("bhk", e.target.value)}
                  className={field}
                >
                  <option value="">Any</option>
                  {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n ? `${n} BHK` : "Studio / no bedrooms"}
                    </option>
                  ))}
                </select>
              </label>
              {[
                ["minBudget", "Minimum budget (₹)"],
                [
                  "budget",
                  filters.purpose === "rent"
                    ? "Maximum monthly rent (₹)"
                    : "Maximum price (₹)",
                ],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className="grid gap-2 text-sm font-semibold text-navy"
                >
                  {label}
                  <input
                    type="number"
                    min="0"
                    max="100000000000"
                    step="any"
                    value={filters[key]}
                    onChange={(e) => setFilter(key, e.target.value)}
                    placeholder="No limit"
                    className={field}
                  />
                </label>
              ))}
              <label className="grid gap-2 text-sm font-semibold text-navy">
                Property type
                <select
                  value={filters.type}
                  onChange={(e) => setFilter("type", e.target.value)}
                  className={field}
                >
                  <option value="">Any</option>
                  {[...new Set([...site.catalogs.propertyTypes, filters.type])]
                    .filter(Boolean)
                    .map((type) => (
                      <option key={type}>{type}</option>
                    ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-navy">
                Furnishing
                <select
                  value={filters.furnishing}
                  onChange={(e) => setFilter("furnishing", e.target.value)}
                  className={field}
                >
                  <option value="">Any</option>
                  {["Unfurnished", "Semi-furnished", "Furnished"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-navy">
                Nearby places within (km)
                <input
                  type="number"
                  min="0.1"
                  max="25"
                  step="0.1"
                  required
                  value={filters.placeRadius}
                  onChange={(e) => setFilter("placeRadius", e.target.value)}
                  className={field}
                />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="grid gap-2 text-sm font-semibold text-navy">
                Possession status
                <select
                  value={filters.status || ""}
                  onChange={(e) => setFilter("status", e.target.value)}
                  className={field}
                >
                  <option value="">Any</option>
                  {[
                    "Ready to move",
                    "Under construction",
                    "Ready to build",
                  ].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-navy">
                Listed by
                <select
                  value={filters.postedBy || ""}
                  onChange={(e) => setFilter("postedBy", e.target.value)}
                  className={field}
                >
                  <option value="">Any</option>
                  {["Owner", "Dealer", "Builder"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-navy">
                Amenities (comma separated)
                <input
                  maxLength={200}
                  value={filters.amenities || ""}
                  onChange={(e) => setFilter("amenities", e.target.value)}
                  placeholder="Parking, Lift"
                  className={field}
                />
              </label>
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-bold text-navy">
                Must be near every selected place
              </legend>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {placeOptions.map((place) => (
                  <label
                    key={place}
                    className="flex min-h-9 items-center gap-2 text-sm text-slate-600"
                  >
                    <input
                      type="checkbox"
                      checked={filters.nearPlaces.split(",").includes(place)}
                      onChange={(e) =>
                        setFilter(
                          "nearPlaces",
                          (e.target.checked
                            ? [
                                ...filters.nearPlaces
                                  .split(",")
                                  .filter(Boolean),
                                place,
                              ]
                            : filters.nearPlaces
                                .split(",")
                                .filter((p) => p !== place)
                          ).join(","),
                        )
                      }
                    />
                    {place}
                  </label>
                ))}
              </div>
            </fieldset>
            <p className="text-sm text-slate-500">
              Nearby-place matches use distances supplied in listings. Listings
              without the requested place/distance data are excluded. These are
              not independently verified walking or driving times.
            </p>
            <button className={`${uiClasses.primaryButton} justify-self-start`}>
              Find matching properties
            </button>
          </form>
        </section>
      )}
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      {showResults && (
        <section className="mt-8" aria-label="Assistant search results">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2
              className="font-display text-2xl font-extrabold text-navy"
              aria-live="polite"
            >
              {items.length} matching properties
            </h2>
            <button
              onClick={() => searchProperties(searchUrl())}
              className={uiClasses.outlineButtonSmall}
            >
              Open full results & filters
            </button>
          </div>
          {items.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.slice(0, 12).map((p) => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  saved={saved.includes(p.id)}
                  onSave={saveProperty}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-line p-8 text-slate-600">
              <p>
                No listings meet every selected condition yet. Try a wider
                distance, another budget or fewer nearby places.
              </p>
              <SiteLink
                href="/properties"
                className="mt-3 inline-block font-bold text-brand"
              >
                Explore all properties
              </SiteLink>
            </div>
          )}
          {items.length > 12 && (
            <p className="mt-4 text-sm text-slate-500">
              Showing the first 12 matches. Open full results for all
              properties.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
