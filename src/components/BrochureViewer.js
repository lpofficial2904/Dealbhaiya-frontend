"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

export default function BrochureViewer({ url, title }) {
  const frame = useRef(null);
  const canvas = useRef(null);
  const [pdf, setPdf] = useState(null);
  const [page, setPage] = useState(1);
  const [width, setWidth] = useState(700);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(1, entry.contentRect.width - 32)),
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    let task;
    import("pdfjs-dist/build/pdf.mjs")
      .then(async (library) => {
        if (!active) return;
        library.GlobalWorkerOptions.workerSrc = "/api/pdf-worker";
        task = library.getDocument({ url, isEvalSupported: false });
        const document = await task.promise;
        if (active) setPdf(document);
      })
      .catch(() => {
        if (active) {
          setError(
            "Preview could not be loaded. Open or download the PDF below.",
          );
          setLoading(false);
        }
      });
    return () => {
      active = false;
      task?.destroy();
    };
  }, [url]);

  useEffect(() => {
    if (!pdf) return;
    let active = true;
    let render;
    pdf
      .getPage(page)
      .then(async (documentPage) => {
        if (!active) return;
        setLoading(true);
        const original = documentPage.getViewport({ scale: 1 });
        const maximumHeight = document.fullscreenElement?.contains(
          frame.current,
        )
          ? Math.max(200, window.innerHeight - 180)
          : 340;
        const scale = Math.min(
          width / original.width,
          maximumHeight / original.height,
        );
        const viewport = documentPage.getViewport({ scale });
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const target = canvas.current;
        target.width = Math.ceil(viewport.width * ratio);
        target.height = Math.ceil(viewport.height * ratio);
        target.style.width = `${viewport.width}px`;
        target.style.height = `${viewport.height}px`;
        render = documentPage.render({
          canvas: target,
          canvasContext: target.getContext("2d"),
          viewport,
          transform: [ratio, 0, 0, ratio, 0, 0],
        });
        await render.promise;
        if (active) {
          setLoading(false);
          setError("");
        }
      })
      .catch((err) => {
        if (active && err.name !== "RenderingCancelledException") {
          setLoading(false);
          setError(
            "This PDF cannot be previewed here. Use the download button.",
          );
        }
      });
    return () => {
      active = false;
      render?.cancel();
    };
  }, [pdf, page, width]);

  return (
    <>
      <div
        ref={frame}
        className="relative flex min-h-[270px] items-center justify-center px-4 py-7 sm:min-h-[360px]"
      >
        <canvas
          ref={canvas}
          role="img"
          aria-label={`PDF brochure for ${title}, page ${page}`}
          className={
            loading || error
              ? "invisible max-w-full"
              : "max-w-full bg-white shadow-xl"
          }
        />
        {(loading || error) && (
          <p
            role="status"
            className="absolute inset-0 flex items-center justify-center p-6 text-center text-xs text-slate-300"
          >
            {error || "Loading brochure…"}
          </p>
        )}
      </div>
      <div className="h-0.5 bg-white/10">
        <div
          className="h-full bg-gold-line transition-[width]"
          style={{ width: pdf ? `${(page / pdf.numPages) * 100}%` : "0%" }}
        />
      </div>
      <div className="flex min-h-12 items-center justify-center gap-4 bg-[#061525] px-3 text-xs text-white">
        <button
          type="button"
          aria-label="Previous brochure page"
          disabled={!pdf || page <= 1}
          onClick={() => setPage((value) => value - 1)}
          className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-white/10 disabled:opacity-30"
        >
          <Icon name="chevron" size={17} className="rotate-90" />
        </button>
        <span aria-live="polite" className="min-w-16 text-center font-semibold">
          {pdf ? `${page} of ${pdf.numPages}` : "PDF preview"}
        </span>
        <button
          type="button"
          aria-label="Next brochure page"
          disabled={!pdf || page >= pdf.numPages}
          onClick={() => setPage((value) => value + 1)}
          className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-white/10 disabled:opacity-30"
        >
          <Icon name="chevron" size={17} className="-rotate-90" />
        </button>
      </div>
    </>
  );
}
