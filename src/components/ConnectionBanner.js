import useWebsite from "../hooks/useWebsite";
import { uiClasses } from "../tailwindClasses";

export default function ConnectionBanner() {
  const { connection, siteError, refresh, refreshSite } = useWebsite();
  if (connection !== "offline" && !siteError) return null;

  return (
    <div
      className="connection-banner bg-[#fff7e7] bg-none text-[#84601a] text-center text-[12px] py-2.5 px-5 max-[721px]:text-[10px] [&_button]:font-bold [&_button]:underline [&_button]:ml-2"
      role="status"
    >
      {connection === "offline"
        ? "Property data is unavailable. Please retry."
        : "Website content could not be refreshed."}{" "}
      <button
        onClick={() => {
          refresh();
          refreshSite();
        }}
        className={uiClasses.buttonReset}
      >
        Retry connection
      </button>
    </div>
  );
}
