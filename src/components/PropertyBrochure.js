"use client";

import { useRef, useState } from "react";
import Icon from "./Icon";
import BrochureViewer from "./BrochureViewer";

export default function PropertyBrochure({ property }) {
  const viewerRef = useRef(null);
  const [fullscreenError, setFullscreenError] = useState(false);
  const brochureUrl = `/api/properties/${encodeURIComponent(property.id)}/brochure`;

  async function expandPreview() {
    try {
      await viewerRef.current.requestFullscreen();
      setFullscreenError(false);
    } catch {
      setFullscreenError(true);
    }
  }

  return (
    <section
      id="property-brochure"
      aria-labelledby="brochure-title"
      className="mt-5 scroll-mt-28 rounded-2xl border border-gold-line/40 bg-white p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2
            id="brochure-title"
            className="premium-heading font-display text-xl font-extrabold text-navy sm:text-2xl"
          >
            View property brochure
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {property.title} &middot; Project brochure
          </p>
        </div>
        {property.brochureUrl && (
          <a
            href={`${brochureUrl}?download=1`}
            download
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gold-line/50 bg-navy px-4 text-sm font-bold text-gold-light hover:bg-[#1c3b50] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            <Icon name="download" size={18} />
            Download brochure
          </a>
        )}
      </div>

      {property.brochureUrl ? (
        <>
          <div
            ref={viewerRef}
            className="group relative mt-5 flex flex-col overflow-hidden rounded-xl border border-gold-line/30 bg-[#151e23] [&:fullscreen]:h-dvh [&:fullscreen]:rounded-none [&:fullscreen]:justify-center"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-gold-light">
              <span className="text-xs font-semibold">PDF brochure</span>
              <div className="flex items-center gap-4">
                <a
                  href={brochureUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-light"
                >
                  Open in new tab
                </a>
                <button
                  type="button"
                  onClick={expandPreview}
                  aria-label="View brochure in full screen"
                  className="grid size-10 cursor-pointer place-items-center rounded-lg border border-gold-line/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light"
                >
                  <Icon name="expand" size={19} />
                </button>
              </div>
            </div>
            <BrochureViewer
              key={property.brochureUrl}
              url={brochureUrl}
              title={property.title}
            />
            <a
              href={`${brochureUrl}?download=1`}
              download
              aria-label="Download property brochure PDF"
              title="Download brochure"
              className="absolute bottom-16 left-5 grid size-11 place-items-center rounded-full border border-gold-line/60 bg-navy text-gold-light shadow-lg hover:bg-[#1c3b50] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-light"
            >
              <Icon name="download" size={21} />
            </a>
          </div>
          {fullscreenError && (
            <p role="status" className="mt-3 text-sm text-slate-600">
              Full screen is unavailable here. Use Open in new tab for a larger
              view.
            </p>
          )}
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            PDF supplied by the advertiser. If your device cannot show the
            preview, use Download brochure or Open in new tab.
          </p>
        </>
      ) : (
        <p className="mt-4 rounded-xl bg-ivory p-4 text-sm leading-relaxed text-slate-600">
          The advertiser has not uploaded a brochure for this property yet.
          Contact the advertiser to request one.
        </p>
      )}
    </section>
  );
}
