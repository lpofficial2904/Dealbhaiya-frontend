"use client";

import { navigate } from "../lib";
import { uiClasses } from "../tailwindClasses";

export default function PageNotFound() {
  return (
    <div className={`empty-state ${uiClasses.emptyStateCompact}`}>
      <h1 className="m-0 font-display tracking-[-0.045em] font-extrabold">
        Let's find your way home.
      </h1>
      <p className="m-0 leading-[1.7]">This page could not be found.</p>
      <button
        className={`button ${uiClasses.primaryButton}`}
        onClick={() => navigate("/")}
      >
        Back to home
      </button>
    </div>
  );
}
