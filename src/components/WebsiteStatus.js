import useWebsite from "../hooks/useWebsite";
import { uiClasses } from "../tailwindClasses";

export default function WebsiteStatus() {
  const { siteError, connection, refreshSite, refresh } = useWebsite();
  const failed = Boolean(siteError) || connection === "offline";
  return (
    <main
      className="page-container w-[min(1320px,_calc(100%_-_96px))] mx-auto max-[721px]:w-[calc(100%_-_36px)] min-[721px]:max-[1201px]:w-[calc(100%_-_64px)] section py-[68px] max-[721px]:py-10"
      aria-live="polite"
      aria-busy={!failed}
    >
      <h1 className="m-0 font-display tracking-[-0.045em] font-extrabold">
        {failed ? "Unable to load the website" : "Loading website..."}
      </h1>
      <p className="m-0 leading-[1.7]">
        {failed
          ? "Please check your connection and try again."
          : "Fetching the latest content and properties."}
      </p>
      {failed && (
        <button
          className={`button ${uiClasses.primaryButton}`}
          onClick={() => {
            refreshSite();
            refresh();
          }}
        >
          Try again
        </button>
      )}
    </main>
  );
}
