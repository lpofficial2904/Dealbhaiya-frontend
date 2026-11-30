"use client";

import { useEffect, useState } from "react";
import { api } from "../lib";
import SiteLink from "./SiteLink";
import Icon from "./Icon";
import PriceTrendComparison from "./PriceTrendComparison";

const panel = "rounded-2xl border border-line bg-white p-5 sm:p-6";
const heading = "font-display text-xl font-extrabold text-navy sm:text-2xl";
const queryLink = (filters) => `/properties?${new URLSearchParams(filters)}`;
const rate = (n) => `₹${Math.round(n).toLocaleString("en-IN")} / sq.ft.`;
const initials = (name) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

export default function PropertyMarketResearch({ property }) {
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [reload, setReload] = useState(0),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true,
      pending = false;
    async function refresh() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const result = await api(
          `/properties/${encodeURIComponent(property.id)}/market`,
        );
        if (active) {
          setData(result);
          setError("");
        }
      } catch (e) {
        if (active) setError(e.message);
      } finally {
        pending = false;
        if (active) setLoading(false);
      }
    }
    refresh();
    const timer = setInterval(refresh, 30000);
    const visible = () => {
      if (!document.hidden) refresh();
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", visible);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [property.id, reload]);
  const city = data?.city || property.city;
  return (
    <div id="market-research" className="mt-10 space-y-6">
      <section className={panel} aria-labelledby="research-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-brand uppercase">
              Research your next address
            </p>
            <h2 id="research-title" className={`${heading} mt-2`}>
              Live property insights in {city}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              DealBhaiya listings and recorded activity. Updates every 30
              seconds while this page is open.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setReload((v) => v + 1);
            }}
            disabled={loading}
            className="min-h-10 rounded-lg border border-line px-4 text-sm font-semibold text-brand disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh insights"}
          </button>
        </div>
        {data && (
          <p className="mt-4 text-xs text-slate-500">
            Last successful refresh:{" "}
            {new Date(data.generatedAt).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            })}{" "}
            IST · {data.inventoryCount} active non-sample listings in this city
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
          >
            {error}{" "}
            {data
              ? "Showing the last successful update; these numbers may be stale."
              : "Insights will appear when the API reconnects."}
          </p>
        )}
      </section>

      <PriceTrendComparison data={data?.priceTrends} property={property} />
      <section className={panel} aria-labelledby="top-gainers">
        <h2 id="top-gainers" className={heading}>
          Top Gainers
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Localities in {city} with the highest recorded increase in median
          asking price, grouped by property type.
        </p>
        {data?.gainers?.length ? (
          <RateTable rows={data.gainers} gainers />
        ) : (
          <p className="mt-4 rounded-xl bg-blue-50 p-4 text-sm leading-relaxed text-navy">
            {loading && !data
              ? "Loading price history..."
              : "A reliable year-on-year ranking is not available yet. We need observations about one year apart and at least 3 active listings per locality/property-type group at both dates. Daily asking-price history is recorded as DealBhaiya listings change."}
          </p>
        )}
        <div className="mt-5">
          <h3 className="text-base font-bold text-navy">
            Current asking rates
          </h3>
          {data?.rates?.length ? (
            <RateTable rows={data.rates.slice(0, 5)} />
          ) : (
            <Empty text="No published sale listings with usable price and area data in this city yet." />
          )}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          Source: DealBhaiya active non-sample sale listings. Rates are medians
          in sq.ft.; this is not a registered transaction index or verified
          valuation. A changing mix of listings can affect the rate. YoY is
          shown only with a comparable observation within 14 days of the
          prior-year date.
        </p>
      </section>

      <section className={panel} aria-labelledby="popular-builders">
        <h2 id="popular-builders" className={heading}>
          Popular builders
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          In {city}, ranked by active listings with a developer name.
        </p>
        {data?.builders?.length ? (
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {data.builders.map((builder) => (
              <SiteLink
                key={builder.name}
                href={queryLink({ developer: builder.name, location: city })}
                className="flex items-center gap-4 rounded-xl border border-line p-4 transition-colors hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="grid size-16 shrink-0 place-items-center rounded-full border border-line bg-slate-50 text-lg font-extrabold text-brand">
                  {initials(builder.name)}
                </span>
                <span className="min-w-0">
                  <strong className="block text-base font-bold text-navy">
                    {builder.name}
                  </strong>
                  <span className="mt-1 block text-sm text-slate-500">
                    {builder.totalListings} active listings ·{" "}
                    {builder.cityListings} in this city
                  </span>
                </span>
              </SiteLink>
            ))}
          </div>
        ) : (
          <Empty text="Builders will appear when published listings include a developer name. No sample profiles are shown." />
        )}
      </section>

      <section className={panel} aria-labelledby="more-dealers">
        <h2 id="more-dealers" className={heading}>
          More dealers who can help you
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Advertisers with active dealer or builder listings in {city}.
        </p>
        {data?.dealers?.length ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.dealers.map((dealer) => (
              <article
                key={`${dealer.advertiserId}-${dealer.name}`}
                className="rounded-xl border border-line p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#10283a] text-[#edce9e]">
                    <Icon name="user" size={25} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-navy">
                      {dealer.name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {dealer.company || dealer.role}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {dealer.listings} active listings in {city}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-4">
                  <SiteLink
                    href={`/property/${dealer.propertyId}`}
                    className="text-sm font-semibold text-brand hover:underline"
                  >
                    View listing & contact
                  </SiteLink>
                  <SiteLink
                    href={queryLink({
                      advertiser: dealer.advertiserId,
                      location: city,
                    })}
                    className="text-sm font-semibold text-brand hover:underline"
                  >
                    All listings
                  </SiteLink>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Empty text="No active dealer or builder listings with a public advertiser name in this city yet." />
        )}
      </section>

      <section className={panel} aria-labelledby="property-demand">
        <h2 id="property-demand" className={heading}>
          Demand in {city}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Where DealBhaiya searches matched listings in the past 30 days.
        </p>
        {data?.demand?.length ? (
          <div className="mt-5 grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.demand.slice(0, 6).map((group) => (
              <article
                key={group.type}
                className="rounded-xl border border-blue-100 bg-slate-50 p-4"
              >
                <h3 className="font-bold text-navy">{group.type}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {group.total} locality-search matches
                </p>
                <ul className="mt-4 space-y-4">
                  {group.localities.map((row) => (
                    <li key={row.locality}>
                      <div className="flex items-center justify-between gap-3">
                        <SiteLink
                          href={queryLink({
                            location: `${row.locality}, ${city}`,
                            type: group.type,
                          })}
                          className="text-sm font-semibold text-navy hover:text-brand hover:underline"
                        >
                          {row.locality}
                        </SiteLink>
                        <span className="text-xs text-slate-500">
                          {row.share.toFixed(1)}%
                        </span>
                      </div>
                      <progress
                        aria-label={`${row.locality}: ${row.share.toFixed(1)} percent of matched locality searches for ${group.type}`}
                        value={row.share}
                        max={100}
                        className="mt-2 h-2 w-full accent-[#6ab6ee]"
                      />
                    </li>
                  ))}
                </ul>
                <SiteLink
                  href={queryLink({ location: city, type: group.type })}
                  className="mt-5 inline-block text-sm font-semibold text-brand"
                >
                  View {group.type.toLowerCase()} listings
                </SiteLink>
              </article>
            ))}
          </div>
        ) : (
          <Empty text="No qualifying search activity has been recorded in this city yet. This section will populate as visitors search actual published listings." />
        )}
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          Shares use recorded search-to-locality matches for each property type.
          One broad search can match multiple localities; these are not unique
          buyer counts. Repeated identical searches are deduplicated for 15
          minutes. Sample listings, GPS coordinates and personal search text are
          excluded.
        </p>
      </section>

      <section className={panel} aria-labelledby="recommended-insights">
        <div className="flex flex-wrap justify-between gap-3">
          <div>
            <h2 id="recommended-insights" className={heading}>
              Recommended Insights
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Localities related to this property and available city inventory.
            </p>
          </div>
          <SiteLink
            href={`/insights?${new URLSearchParams({ city, locality: property.locality || "" })}`}
            className="self-start rounded-lg border border-line px-4 py-2 text-sm font-semibold text-brand"
          >
            View all insights
          </SiteLink>
        </div>
        {data?.recommendations?.length ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.recommendations.map((r) => (
              <SiteLink
                key={r.locality}
                href={`/insights?${new URLSearchParams({ city, locality: r.locality })}`}
                className="overflow-hidden rounded-xl border border-line hover:border-blue-300"
              >
                <div className="relative flex h-36 items-center justify-center overflow-hidden bg-[#f4ead9]">
                  <div className="absolute inset-0 bg-[linear-gradient(35deg,transparent_45%,#ffffff80_45%,#ffffff80_50%,transparent_50%),linear-gradient(120deg,transparent_35%,#d8c5a060_35%,#d8c5a060_39%,transparent_39%)]" />
                  <span className="relative grid size-16 place-items-center rounded-full border-4 border-white bg-white/80 text-brand">
                    <Icon name="pin" size={35} />
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-navy">{r.locality} Insights</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {city} · {r.listings} active listings
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {r.types.join(", ")}
                  </p>
                </div>
              </SiteLink>
            ))}
          </div>
        ) : (
          <Empty text="Locality recommendations will appear when this city has active listings." />
        )}
      </section>
    </div>
  );
}

function Empty({ text }) {
  return (
    <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
      {text}
    </p>
  );
}
function RateTable({ rows, gainers = false }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-line">
      <table className="w-full min-w-[580px] text-left text-sm">
        <caption className="sr-only">
          {gainers
            ? "Top locality asking-price gainers"
            : "Current median asking rates by locality and property type"}
        </caption>
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">
              Locality / type
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Rate on DealBhaiya
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Price history
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-t border-line">
              <th scope="row" className="px-4 py-4">
                <SiteLink
                  href={queryLink({
                    location: `${row.locality}, ${row.city}`,
                    type: row.type,
                    purpose: "buy",
                  })}
                  className="flex items-center gap-3 font-bold text-navy hover:text-brand"
                >
                  <span className="grid size-10 place-items-center rounded-full bg-amber-50 text-brand">
                    <Icon name="pin" size={21} />
                  </span>
                  <span>
                    {row.locality}
                    <span className="mt-1 block text-xs font-normal text-slate-500">
                      {row.type}
                    </span>
                  </span>
                </SiteLink>
              </th>
              <td className="px-4 py-4 font-semibold text-navy">
                {rate(row.rate)}
                <span className="mt-1 block text-xs font-normal text-slate-500">
                  {row.listings} listings
                </span>
              </td>
              <td className="px-4 py-4">
                <p
                  className={
                    row.yoy == null
                      ? "text-xs text-slate-500"
                      : row.yoy >= 0
                        ? "text-sm font-semibold text-emerald-700"
                        : "text-sm font-semibold text-red-700"
                  }
                >
                  {row.yoy == null
                    ? "YoY data not available"
                    : `${row.yoy > 0 ? "+" : ""}${row.yoy.toFixed(1)}% YoY`}
                </p>
                {row.baselineDay && (
                  <p className="mt-1 text-xs text-slate-500">
                    Compared with {row.baselineDay}
                  </p>
                )}
                <Sparkline values={row.history.map((s) => s.rate)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Sparkline({ values }) {
  if (values.length < 2)
    return <p className="mt-1 text-xs text-slate-400">History building</p>;
  const low = Math.min(...values),
    high = Math.max(...values);
  const points = values
    .map(
      (value, i) =>
        `${4 + (i / (values.length - 1)) * 112},${30 - (high === low ? 0.5 : (value - low) / (high - low)) * 24}`,
    )
    .join(" ");
  return (
    <svg
      viewBox="0 0 120 36"
      role="img"
      aria-label="Recorded daily median asking-rate observations"
      className="mt-2 h-9 w-28"
    >
      <polyline points={points} fill="none" stroke="#15934a" strokeWidth="2" />
    </svg>
  );
}
