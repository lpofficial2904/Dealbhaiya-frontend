"use client";

import { useId, useState } from "react";
import SiteLink from "./SiteLink";

const colors = ["#7440e8", "#ec9d39", "#079675", "#1676d2"];
const currency = (value) =>
  value == null
    ? "Not available"
    : `₹${Math.round(value).toLocaleString("en-IN")}`;
const dateOf = (date) => new Date(`${date}T12:00:00Z`);
const quarterIndex = (point) =>
  Number(point.quarter.slice(0, 4)) * 4 + Number(point.quarter.slice(-1));

export default function PriceTrendComparison({ data, property }) {
  const [mode, setMode] = useState("locality"),
    [years, setYears] = useState(3),
    [selected, setSelected] = useState([]),
    [choosing, setChoosing] = useState(false);
  const options = data?.series?.filter((s) => s.kind === mode) || [];
  const primaryId = mode === "locality" ? data?.localityId : data?.societyId;
  const primary = options.find((s) => s.id === primaryId) || options[0];
  const rows = primary
    ? [
        primary,
        ...options.filter(
          (s) => s.id !== primary.id && selected.includes(s.id),
        ),
      ].slice(0, 4)
    : [];
  const purpose = data?.purpose || property.purpose,
    type = data?.type || property.type;
  const now = new Date(),
    start = new Date(now);
  start.setFullYear(now.getFullYear() - years);
  start.setMonth(Math.floor(start.getMonth() / 3) * 3, 1);
  start.setHours(0, 0, 0, 0);
  const chartRows = rows.map((row) => ({
    ...row,
    points: row.observations.filter(
      (point) => dateOf(point.date) >= start && dateOf(point.date) <= now,
    ),
  }));
  function toggle(id) {
    setSelected((ids) =>
      ids.includes(id)
        ? ids.filter((v) => v !== id)
        : ids.length < 3
          ? [...ids, id]
          : ids,
    );
  }
  const unit = purpose === "rent" ? "/ sq.ft. / month" : "/ sq.ft.";
  return (
    <section
      id="price-trends"
      className="rounded-2xl border border-line bg-white p-5 sm:p-6"
      aria-labelledby="price-trend-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2
            id="price-trend-heading"
            className="font-display text-xl font-extrabold text-navy sm:text-2xl"
          >
            Price Trend & Comparison
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Showing for{" "}
            <strong className="font-semibold text-navy">
              {purpose === "rent" ? "Rent" : "Buy"} — {type}
            </strong>{" "}
            in {data?.city || property.city}
          </p>
        </div>
        <div
          className="inline-flex rounded-lg bg-slate-100 p-1"
          role="group"
          aria-label="Price comparison group"
        >
          {[
            ["locality", "With Locality"],
            ["society", "With Societies"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => {
                setMode(value);
                setSelected([]);
                setChoosing(false);
              }}
              className={`min-h-10 rounded-md px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand ${mode === value ? "border border-blue-100 bg-white text-navy shadow-sm" : "text-slate-500 hover:text-brand"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-5 text-sm leading-relaxed text-slate-500">
        Quarterly averages of observed daily median asking rates on DealBhaiya.
        Comparisons use the same property type and purpose.
      </p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-wide text-slate-400 uppercase">
            Current median asking rate · {primary?.name || "No recorded group"}
          </p>
          <p className="mt-2 text-3xl font-extrabold text-navy">
            {currency(primary?.currentRate)}
            {primary?.currentRate != null && (
              <span className="ml-1 text-sm font-normal text-slate-400">
                {unit}
              </span>
            )}
          </p>
        </div>
        <label className="grid gap-1 text-xs font-semibold text-slate-500">
          History period
          <select
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="min-h-10 rounded-lg border border-line bg-white px-3 text-sm text-navy"
          >
            {[1, 3, 5].map((n) => (
              <option key={n} value={n}>
                Last {n} {n === 1 ? "year" : "years"}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-5">
        <p className="text-xs font-bold tracking-wide text-slate-400 uppercase">
          Average observed rate per quarter
        </p>
        <TrendChart series={chartRows} start={start} end={now} unit={unit} />
      </div>
      {!data && (
        <p role="status" className="mt-3 text-sm text-slate-500">
          Price history will appear with the live market update.
        </p>
      )}
      {data && !options.length && (
        <p className="mt-3 rounded-lg bg-blue-50 p-4 text-sm text-navy">
          {mode === "society"
            ? "No society-level observations are available for this city, property type and purpose yet. Advertisers can add a Society / Project name in their listing to start collecting this history."
            : "No locality asking-rate observations are available for this property type yet."}
        </p>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xs font-bold tracking-wide text-slate-400 uppercase">
          Currently comparing
        </h3>
        <button
          type="button"
          onClick={() => setChoosing((v) => !v)}
          aria-expanded={choosing}
          className="min-h-10 text-sm font-semibold text-brand"
        >
          {choosing
            ? "Done selecting"
            : `Compare other ${mode === "locality" ? "localities" : "societies"}`}
        </button>
      </div>
      {choosing && (
        <fieldset className="mt-3 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
          <legend className="px-1 text-sm font-semibold text-navy">
            Choose up to 3 comparisons
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {options
              .filter((s) => s.id !== primary?.id)
              .map((s) => (
                <label
                  key={s.id}
                  className="flex min-h-9 items-center gap-2 text-sm text-slate-600"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(s.id)}
                    disabled={!selected.includes(s.id) && selected.length >= 3}
                    onChange={() => toggle(s.id)}
                  />
                  {s.name}{" "}
                  <span className="text-xs text-slate-400">
                    ({s.listings} listings)
                  </span>
                </label>
              ))}
            {options.length <= 1 && (
              <p className="text-sm text-slate-500">
                No additional comparable groups have been recorded yet.
              </p>
            )}
          </div>
        </fieldset>
      )}
      {rows.length > 0 && (
        <div className="mt-3 overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">
              Current asking rates and recorded percentage changes for selected{" "}
              {mode === "locality" ? "localities" : "societies"}
            </caption>
            <thead className="bg-slate-50 text-navy">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  {mode === "locality" ? "Locality" : "Society"}
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Current price
                </th>
                {[1, 3, 5].map((n) => (
                  <th key={n} scope="col" className="px-4 py-3 font-semibold">
                    Last {n} {n === 1 ? "year" : "years"}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr
                  key={row.id}
                  className={`border-t border-line ${index === 0 ? "bg-sky-50" : "bg-white"}`}
                >
                  <th scope="row" className="px-4 py-4">
                    <span className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="size-3 shrink-0 rounded-sm"
                        style={{ backgroundColor: colors[index] }}
                      />
                      <span className="font-semibold text-navy">
                        {row.name}
                        <span className="mt-1 block text-xs font-normal text-slate-500">
                          {row.listings} current listings
                          {index === 0 ? " · Primary" : ""}
                        </span>
                      </span>
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => toggle(row.id)}
                          className="ml-1 text-xs font-medium text-brand"
                          aria-label={`Remove ${row.name} comparison`}
                        >
                          Remove
                        </button>
                      )}
                    </span>
                  </th>
                  <td className="px-4 py-4 font-semibold text-navy">
                    {currency(row.currentRate)}
                    {row.currentRate != null && (
                      <span className="mt-1 block text-xs font-normal text-slate-400">
                        {unit}
                      </span>
                    )}
                  </td>
                  {[1, 3, 5].map((n) => {
                    const change = row.changes[n];
                    return (
                      <td key={n} className="px-4 py-4">
                        {change ? (
                          <>
                            <span
                              className={`font-semibold ${change.percent >= 0 ? "text-emerald-700" : "text-red-700"}`}
                            >
                              {change.percent > 0 ? "+" : ""}
                              {change.percent.toFixed(1)}%
                            </span>
                            <span className="mt-1 block text-xs text-slate-400">
                              vs {change.baselineDay}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Not enough history
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        No historical prices are backfilled or forecast. Missing quarters remain
        gaps. Percentage changes need at least 3 listings at both dates and an
        observation within 14 days of the comparison date. Asking rates use the
        area supplied in each listing; carpet/built-up area definitions may
        differ. Listing mix changes can affect medians. These figures are not
        registered transaction prices or verified valuations.
      </p>
      <SiteLink
        href={`/insights?${new URLSearchParams({ city: property.city, locality: property.locality || "" })}`}
        className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg border border-brand px-5 text-sm font-semibold text-brand hover:bg-blue-50"
      >
        More locality price details
      </SiteLink>
    </section>
  );
}

function TrendChart({ series, start, end, unit }) {
  const id = useId().replace(/:/g, "");
  const all = series.flatMap((s) => s.points);
  if (!all.length)
    return (
      <div className="mt-4 grid min-h-52 place-items-center rounded-xl border border-dashed border-line bg-slate-50 px-5 text-center text-sm leading-relaxed text-slate-500">
        No recorded price points for the selected period. Current rates and
        future observations will appear here as real listings are recorded.
      </div>
    );
  const min = Math.min(...all.map((p) => p.rate)),
    max = Math.max(...all.map((p) => p.rate));
  const padding = Math.max((max - min) * 0.2, max * 0.08, 1),
    lower = Math.max(0, min - padding),
    upper = max + padding;
  const begin = start.getTime(),
    finish = end.getTime();
  const x = (date) =>
    75 + ((dateOf(date).getTime() - begin) / Math.max(1, finish - begin)) * 720;
  const y = (rate) => 225 - ((rate - lower) / (upper - lower)) * 175;
  const segments = (points) => {
    const result = [];
    for (const p of points) {
      const current = result.at(-1);
      if (current && quarterIndex(p) - quarterIndex(current.at(-1)) === 1)
        current.push(p);
      else result.push([p]);
    }
    return result;
  };
  return (
    <figure className="mt-3">
      <svg
        viewBox="0 0 850 280"
        className="w-full"
        role="img"
        aria-labelledby={`${id}-title ${id}-description`}
      >
        <title id={`${id}-title`}>
          Observed quarterly asking-rate comparison
        </title>
        <desc id={`${id}-description`}>
          Rates {unit}. Each point is a recorded quarter. Gaps indicate
          unobserved quarters. The current rate and historical percentage
          changes appear in the table below.
        </desc>
        <defs>
          {series.map((s, index) => (
            <linearGradient
              key={s.id}
              id={`${id}-fill-${index}`}
              x1="0"
              x2="0"
              y1="0"
              y2="1"
            >
              <stop offset="0%" stopColor={colors[index]} stopOpacity="0.2" />
              <stop
                offset="100%"
                stopColor={colors[index]}
                stopOpacity="0.02"
              />
            </linearGradient>
          ))}
        </defs>
        {[0, 1, 2, 3, 4].map((tick) => {
          const value = lower + ((upper - lower) * tick) / 4;
          return (
            <g key={tick}>
              <line
                x1="75"
                x2="795"
                y1={y(value)}
                y2={y(value)}
                stroke="#e4eaf2"
              />
              <text
                x="67"
                y={y(value) + 4}
                textAnchor="end"
                fill="#7f8ea3"
                fontSize="12"
              >
                ₹
                {value >= 1000
                  ? `${(value / 1000).toFixed(1)}K`
                  : Math.round(value)}
              </text>
            </g>
          );
        })}
        {series.map((s, index) => (
          <g key={s.id}>
            {segments(s.points).map((segment, n) => (
              <g key={n}>
                {segment.length > 1 && (
                  <>
                    <polygon
                      points={`${x(segment[0].date)},225 ${segment.map((p) => `${x(p.date)},${y(p.rate)}`).join(" ")} ${x(segment.at(-1).date)},225`}
                      fill={`url(#${id}-fill-${index})`}
                    />
                    <polyline
                      points={segment
                        .map((p) => `${x(p.date)},${y(p.rate)}`)
                        .join(" ")}
                      fill="none"
                      stroke={colors[index]}
                      strokeWidth="2.5"
                    />
                  </>
                )}
                {segment.map((p) => (
                  <circle
                    key={p.quarter}
                    cx={x(p.date)}
                    cy={y(p.rate)}
                    r="4"
                    fill={colors[index]}
                    tabIndex={0}
                  >
                    <title>
                      {s.name} · {p.quarter} · {currency(p.rate)} {unit} ·{" "}
                      {p.observations} daily observations
                    </title>
                  </circle>
                ))}
              </g>
            ))}
          </g>
        ))}
        {[0, 1, 2, 3].map((i) => {
          const time = begin + ((finish - begin) * i) / 3;
          return (
            <text
              key={i}
              x={75 + (720 * i) / 3}
              y="256"
              textAnchor="middle"
              fill="#7f8ea3"
              fontSize="12"
            >
              {new Date(time).toLocaleDateString("en-IN", {
                month: "short",
                year: "numeric",
              })}
            </text>
          );
        })}
      </svg>
      <figcaption className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
        {series.map((s, index) => (
          <span key={s.id} className="inline-flex items-center gap-2">
            <span
              className="size-2.5 rounded-sm"
              style={{ backgroundColor: colors[index] }}
            />
            {s.name}
            {s.points.length === 1 ? " · One observed quarter" : ""}
          </span>
        ))}
      </figcaption>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-semibold text-brand">
          View exact quarterly observations
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              Exact rates behind the comparison chart
            </caption>
            <thead>
              <tr>
                {["Group", "Quarter", "Rate", "Recorded days"].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className="border-b border-line px-3 py-2 text-slate-500"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {series.flatMap((s) =>
                s.points.map((p) => (
                  <tr key={`${s.id}-${p.quarter}`}>
                    <th
                      scope="row"
                      className="px-3 py-2 font-semibold text-navy"
                    >
                      {s.name}
                    </th>
                    <td className="px-3 py-2">{p.quarter}</td>
                    <td className="px-3 py-2">
                      {currency(p.rate)} {unit}
                    </td>
                    <td className="px-3 py-2">{p.observations}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
