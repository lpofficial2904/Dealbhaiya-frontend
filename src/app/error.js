"use client";
import { uiClasses } from "../tailwindClasses";

export default function ErrorPage({ reset }) {
  return (
    <section
      className={`page-container section empty-state ${uiClasses.emptyState}`}
      role="alert"
    >
      <h1 className="m-0 font-display tracking-[-0.045em] font-extrabold">
        Unable to load this page
      </h1>
      <p className="m-0 leading-[1.7]">
        Please check your connection and try again.
      </p>
      <button className={`button ${uiClasses.primaryButton}`} onClick={reset}>
        Try again
      </button>
    </section>
  );
}
