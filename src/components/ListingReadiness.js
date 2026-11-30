import { listingReadiness } from "../propertyIntelligence";
import { uiClasses } from "../tailwindClasses";

export default function ListingReadiness({ properties, onEdit }) {
  if (!properties.length) return null;
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl font-extrabold text-navy">
        Make your listing decision-ready
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        A completeness check helps buyers understand your property. It does not
        verify the property or predict sale speed.
      </p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {properties.map((p) => {
          const readiness = listingReadiness(p);
          return (
            <article
              key={p.id}
              className="rounded-2xl border border-line bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-bold text-navy">{p.title}</h3>
                <strong className="shrink-0 text-xl text-brand">
                  {readiness.score}%
                </strong>
              </div>
              <progress
                value={readiness.score}
                max={100}
                aria-label={`Listing completeness for ${p.title}`}
                className="mt-3 h-2 w-full accent-brand"
              />
              <ul className="mt-4 space-y-2">
                {readiness.checks.map((c) => (
                  <li key={c.label} className="text-sm">
                    <span
                      className={
                        c.complete
                          ? "font-semibold text-emerald-800"
                          : "font-semibold text-slate-600"
                      }
                    >
                      {c.complete ? "Complete" : "To improve"}: {c.label}
                    </span>
                    {!c.complete && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        {c.suggestion}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => onEdit(p)}
                className={`${uiClasses.outlineButtonSmall} mt-4`}
              >
                Improve this listing
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
