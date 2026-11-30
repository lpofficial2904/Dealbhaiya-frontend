import { cn, money, navigate } from "../lib";
import { startTransition, useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { Brand, NavigationMenu } from "./Navbar";
import LocationSelector from "./LocationSelector";
import SiteLink from "./SiteLink";

import { getCurrentLocation } from "../location";
import { getNearbyOrigin, setNearbyOrigin } from "../nearby";
import { residentialTypes, searchSuggestions } from "../search";
import { readSearches, saveSearch, clearSearches } from "../searchHistory";
import useWebsite from "../hooks/useWebsite";
import { uiClasses } from "../tailwindClasses";

const tabs = [
  ["buy", "Buy"],
  ["rent", "Rent"],
  ["launch", "New Launch"],
  ["commercial", "Commercial"],
  ["plots", "Plots/Land"],
  ["projects", "Projects"],
];

export default function PropertySearch({
  onPost,
  properties = [],
  initial = {},
  compact = false,
}) {
  const { site, searchProperties, user, openAuth } = useWebsite();
  const residentialOptions = site.catalogs.propertyTypes
    .filter((value) => value !== "Commercial")
    .map((value) => [
      value,
      residentialTypes.find(([type]) => type === value)?.[1] || value,
    ]);
  const allResidential = residentialOptions.map(([value]) => value);
  const initialTab =
    initial.type === "Commercial"
      ? "commercial"
      : initial.type === "Plot"
        ? "plots"
        : initial.project
          ? "projects"
          : initial.purpose || "buy";
  const [tab, setTab] = useState(initialTab);
  const [types, setTypes] = useState(
    initial.type
      ? [initial.type]
      : initial.types
        ? initial.types.split(",")
        : allResidential,
  );
  const [location, setLocation] = useState(
    initial.query || initial.location || "",
  );
  const [budget, setBudget] = useState(initial.budget || "");
  const [bhk, setBhk] = useState(initial.bhk || "");
  const [status, setStatus] = useState(initial.status || "");
  const [postedBy, setPostedBy] = useState(initial.postedBy || "");
  const [recent, setRecent] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [locating, setLocating] = useState(false);
  const [dockHeight, setDockHeight] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const docked = !compact && dockHeight > 0;
  const input = useRef(null),
    root = useRef(null),
    locationRequest = useRef(null);
  const options =
    tab === "commercial"
      ? [["Commercial", "Commercial properties"]]
      : tab === "plots"
        ? [["Plot", "Residential Land"]]
        : residentialOptions;
  const suggestions = searchSuggestions(
    properties,
    location,
    residentialOptions,
  );
  const allSelected = options.every(([value]) => types.includes(value));
  const typeLabel = allSelected
    ? tab === "commercial"
      ? "All Commercial"
      : tab === "plots"
        ? "Plots / Land"
        : "All Residential"
    : types.length === 1
      ? options.find(([value]) => value === types[0])?.[1] || types[0]
      : types.length
        ? types.length + " Property Types"
        : "Select property type";
  const activeCount = [budget, bhk, status, postedBy].filter(Boolean).length;

  useEffect(() => {
    if (compact) return;

    let frame = 0;
    function checkPosition() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const search = root.current;
        if (!search) return;
        const height =
          search.getBoundingClientRect().top <= 0 ? search.offsetHeight : 0;
        setDockHeight(height);
        if (!height) setMenuOpen(false);
      });
    }
    checkPosition();
    window.addEventListener("scroll", checkPosition, { passive: true });
    window.addEventListener("resize", checkPosition);
    return () => {
      window.removeEventListener("scroll", checkPosition);
      window.removeEventListener("resize", checkPosition);
      cancelAnimationFrame(frame);
    };
  }, [compact]);

  useEffect(() => {
    function outside(e) {
      if (!root.current?.contains(e.target)) {
        setFilterOpen(false);
        setSuggestOpen(false);
      }
    }
    function escape(e) {
      if (e.key === "Escape") {
        setFilterOpen(false);
        setSuggestOpen(false);
        setExpanded(false);
      }
    }
    function history() {
      setRecent(readSearches());
    }
    startTransition(() => setRecent(readSearches()));
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("storage", history);
    window.addEventListener("dealbhaiya-search-history", history);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("storage", history);
      window.removeEventListener("dealbhaiya-search-history", history);
      locationRequest.current?.abort();
    };
  }, []);

  function changeLocation(value) {
    locationRequest.current?.abort();
    setLocating(false);
    setLocation(value);
    setNotice("");
  }
  function changeTab(value) {
    setTab(value);
    setTypes(
      value === "commercial"
        ? ["Commercial"]
        : value === "plots"
          ? ["Plot"]
          : allResidential,
    );
    setBudget("");
    setBhk("");
    setStatus("");
    setPostedBy("");
    setNotice("");
    setSuggestOpen(false);
  }
  function reset() {
    setTypes(options.map(([value]) => value));
    setBudget("");
    setBhk("");
    setStatus("");
    setPostedBy("");
    setNotice("");
  }
  function toggleType(value) {
    setTypes((current) =>
      current.includes(value)
        ? current.filter((x) => x !== value)
        : [...current, value],
    );
  }
  function params(nearby = false) {
    if (!types.length) {
      setNotice("Please select at least one property type.");
      setFilterOpen(true);
      return null;
    }
    const q = new URLSearchParams();
    for (const key of [
      "nearPlaces",
      "placeRadius",
      "minBudget",
      "minArea",
      "maxArea",
      "furnishing",
      "bathrooms",
      "amenities",
      "rera",
      "postedWithin",
      "transactionType",
    ]) {
      if (initial[key]) q.set(key, initial[key]);
    }
    if (tab !== "commercial") q.set("purpose", tab === "rent" ? "rent" : "buy");
    q.set("types", types.join(","));
    if (tab === "launch" || tab === "projects") q.set("project", "true");
    if (budget) q.set("budget", budget);
    if (bhk) q.set("bhk", bhk);
    if (status) q.set("status", status);
    if (postedBy) q.set("postedBy", postedBy);
    if (
      nearby ||
      (initial.nearby === "true" && !location.trim() && getNearbyOrigin())
    ) {
      q.set("nearby", "true");
      q.set("radius", initial.radius || "10");
    } else if (location.trim()) q.set("query", location.trim());
    return q;
  }
  function finishSearch(q) {
    const url = "/properties?" + q;
    const place = q.get("nearby")
      ? "Near me"
      : location.trim() || site.brand.serviceArea;
    const summary = [
      tabs.find(([value]) => value === tab)?.[1] || "Buy",
      place,
      allSelected ? null : typeLabel,
      bhk ? bhk + " BHK" : null,
      budget ? "Up to " + money(Number(budget), tab === "rent") : null,
    ]
      .filter(Boolean)
      .join(" | ");
    setRecent(saveSearch({ url, label: summary.slice(0, 220) }));
    setFilterOpen(false);
    setSuggestOpen(false);
    setExpanded(false);
    searchProperties(url);
  }
  function search(e) {
    e?.preventDefault();
    const q = params();
    if (q) finishSearch(q);
  }
  async function detectLocation() {
    const q = params(true);
    if (!q || locating) return;
    if (!window.isSecureContext) {
      setNotice("Use HTTPS or localhost to enable your current location.");
      return;
    }
    const controller = new AbortController();
    locationRequest.current?.abort();
    locationRequest.current = controller;
    setLocating(true);
    setNotice("Finding properties near you...");
    try {
      const position = await getCurrentLocation({ signal: controller.signal });
      if (controller.signal.aborted) return;
      setNearbyOrigin(position);
      finishSearch(q);
    } catch (err) {
      if (err.name !== "AbortError") setNotice(err.message);
    } finally {
      if (!controller.signal.aborted) setLocating(false);
    }
  }
  function voiceSearch() {
    navigate("/assistant");
  }
  function chooseSuggestion(item) {
    if (item.kind === "Property type") {
      const match = residentialOptions.find(
        ([, label]) => label === item.label,
      );
      if (match) {
        setTypes([match[0]]);
        changeLocation("");
      }
    } else changeLocation(item.label);
    input.current?.focus();
    setSuggestOpen(false);
  }

  return (
    <>
      <div
        ref={root}
        className={cn(
          "home-search-area",
          compact
            ? propertySearchClasses.inlineArea
            : propertySearchClasses.homeArea,
          compact ? "w-full" : propertySearchClasses.centeredWidth,
          filterOpen || suggestOpen ? "z-[45]" : docked ? "z-30" : "z-[6]",
        )}
        style={docked ? { minHeight: dockHeight } : undefined}
      >
        {(filterOpen || suggestOpen) && (
          <button
            className={`search-scrim ${propertySearchClasses.scrim}`}
            aria-label="Close search options"
            tabIndex={-1}
            onClick={() => {
              setFilterOpen(false);
              setSuggestOpen(false);
            }}
          />
        )}
        <section
          className={cn(
            "portal-search",
            docked ? dockedNavbar.bar : propertySearchClasses.portalSearch,
          )}
          aria-label="Find a property"
        >
          {docked && (
            <div className={dockedNavbar.identity}>
              <Brand />
              <div className={dockedNavbar.location}>
                <LocationSelector
                  autoDetect={false}
                  fallbackLabel={site.brand.city}
                />
              </div>
            </div>
          )}
          <div
            className={`portal-tabs ${propertySearchClasses.portalTabs}`}
            hidden={docked}
            aria-label="Property search category"
          >
            {tabs.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={tab === value}
                className={cn(
                  uiClasses.buttonReset,
                  tab === value ? "selected" : "",
                )}
                onClick={() => changeTab(value)}
              >
                {label}
                {value === "launch" && (
                  <span className="new-launch-dot inline-block w-1.5 h-1.5 align-top rounded-full bg-[#e52234] bg-none mt-[21px] mr-0 mb-0 ml-1 max-[601px]:mt-[15px] min-[601px]:max-[781px]:mt-[17px]" />
                )}
              </button>
            ))}
            <button
              className={`portal-post ${propertySearchClasses.portalPost}`}
              onClick={onPost}
            >
              Post Property <span>FREE</span>
            </button>
          </div>
          <div className={docked ? dockedNavbar.searchArea : undefined}>
            <form
              className={cn(
                "portal-search-row",
                docked
                  ? dockedNavbar.form
                  : propertySearchClasses.portalSearchRow,
              )}
              onSubmit={search}
            >
              {docked && (
                <select
                  aria-label="Property search category"
                  value={tab}
                  onChange={(event) => changeTab(event.target.value)}
                  className={dockedNavbar.category}
                >
                  {tabs.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                className={cn(
                  `${propertySearchClasses.selectTrigger} text-inherit bg-transparent`,
                  "portal-type portal-type-button",
                  docked
                    ? dockedNavbar.filters
                    : `${propertySearchClasses.portalType} border-r bg-white text-[#50617f] max-[721px]:border-b`,
                  filterOpen && "is-open",
                )}
                onClick={() => {
                  setFilterOpen(!filterOpen);
                  setSuggestOpen(false);
                }}
                aria-expanded={filterOpen}
                aria-controls="residential-filters"
                aria-label={docked ? `Filters: ${typeLabel}` : undefined}
              >
                <span>{typeLabel}</span>
                <Icon name={docked ? "filter" : "chevron"} size={16} />
                {activeCount > 0 && <small>{activeCount}</small>}
              </button>
              <div
                className={`portal-query ${docked ? dockedNavbar.query : propertySearchClasses.portalQuery}`}
              >
                <Icon name="search" size={21} />
                <label className="sr-only" htmlFor="home-property-search">
                  Search locality, city or property name
                </label>
                <input
                  id="home-property-search"
                  ref={input}
                  type="search"
                  enterKeyHint="search"
                  value={location}
                  onChange={(e) => {
                    changeLocation(e.target.value);
                    setSuggestOpen(true);
                    setFilterOpen(false);
                  }}
                  onFocus={() => {
                    setSuggestOpen(true);
                    setFilterOpen(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setSuggestOpen(false);
                  }}
                  placeholder={
                    docked
                      ? "City, locality or project"
                      : "Search city, locality or property across " +
                        site.brand.serviceArea
                  }
                  autoComplete="off"
                  maxLength={100}
                  aria-expanded={suggestOpen}
                  aria-controls="property-suggestions"
                  className={uiClasses.inputReset}
                />
              </div>
              <div
                className={`portal-tools ${docked ? dockedNavbar.tools : propertySearchClasses.portalTools}`}
              >
                <button
                  type="button"
                  className={cn(
                    `${propertySearchClasses.selectTrigger} text-inherit bg-transparent`,
                    `search-tool search-in-city ${propertySearchClasses.tool} bg-[#eff8ff] text-[#0089ee]`,
                    locating && "is-locating",
                  )}
                  onClick={detectLocation}
                  disabled={locating}
                  aria-busy={locating}
                  aria-label="Find properties near me"
                  title="Find properties near me"
                >
                  <svg
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <circle cx="12" cy="12" r="7" />
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 1v4m0 14v4M1 12h4m14 0h4" />
                  </svg>
                </button>
                <button
                  type="button"
                  className={cn(
                    `${propertySearchClasses.selectTrigger} text-inherit bg-transparent`,
                    `search-tool ${propertySearchClasses.tool} bg-[#eff8ff] text-[#0089ee]`,
                  )}
                  onClick={voiceSearch}
                  aria-label="Open Hindi, English and Hinglish voice search"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <rect x="9" y="2" width="6" height="12" rx="3" />
                    <path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v4m-4 0h8" />
                  </svg>
                </button>
              </div>
              <button
                className={`portal-submit ${docked ? dockedNavbar.submit : propertySearchClasses.portalSubmit}`}
                type="submit"
                aria-label="Search properties"
              >
                <Icon name="search" size={21} />
                <span>Search</span>
              </button>
            </form>
            {notice && (
              <p
                className={`search-notice ${propertySearchClasses.notice}`}
                role="status"
              >
                {notice}
              </p>
            )}
            {filterOpen && (
              <section
                className={cn(
                  `residential-filter-panel ${propertySearchClasses.residentialFilterPanel}`,
                  docked && "max-h-[65dvh] overflow-y-auto",
                )}
                id="residential-filters"
                aria-label="Property filters"
              >
                <div
                  className={`filter-panel-heading ${propertySearchClasses.filterPanelHeading}`}
                >
                  <h2 className="m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-brand">
                    {tab === "commercial"
                      ? "Commercial properties"
                      : "Residential properties"}
                  </h2>
                  <button className={uiClasses.textButton} onClick={reset}>
                    Clear filters
                  </button>
                </div>
                <div
                  className={`residential-checkboxes ${propertySearchClasses.residentialCheckboxes}`}
                >
                  {options.map(([value, label]) => (
                    <label key={value}>
                      <input
                        type="checkbox"
                        checked={types.includes(value)}
                        onChange={() => toggleType(value)}
                        className={uiClasses.inputReset}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
                <div
                  className={`commercial-switch ${propertySearchClasses.commercialSwitch}`}
                >
                  {tab === "commercial" ? (
                    <>
                      Looking for residential properties?{" "}
                      <button
                        onClick={() => changeTab("buy")}
                        className={uiClasses.buttonReset}
                      >
                        Click here
                      </button>
                    </>
                  ) : (
                    <>
                      Looking for commercial properties?{" "}
                      <button
                        onClick={() => changeTab("commercial")}
                        className={uiClasses.buttonReset}
                      >
                        Click here
                      </button>
                    </>
                  )}
                </div>
                <div
                  className={`advanced-search-filters ${propertySearchClasses.advancedSearchFilters}`}
                >
                  <label>
                    <span className="sr-only">Maximum budget</span>
                    <select
                      aria-label="Maximum budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="[-webkit-tap-highlight-color:transparent] focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
                    >
                      <option value="">Budget</option>
                      {(tab === "rent"
                        ? [
                            [20000, "Up to Rs 20,000 / month"],
                            [30000, "Up to Rs 30,000 / month"],
                            [50000, "Up to Rs 50,000 / month"],
                            [100000, "Up to Rs 1 lakh / month"],
                          ]
                        : [
                            [5000000, "Up to Rs 50 lakh"],
                            [7500000, "Up to Rs 75 lakh"],
                            [10000000, "Up to Rs 1 crore"],
                            [20000000, "Up to Rs 2 crore"],
                          ]
                      ).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className="sr-only">Bedroom</span>
                    <select
                      aria-label="Bedroom"
                      value={bhk}
                      onChange={(e) => setBhk(e.target.value)}
                      className="[-webkit-tap-highlight-color:transparent] focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
                    >
                      <option value="">Bedroom</option>
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n} BHK
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className="sr-only">Construction status</span>
                    <select
                      aria-label="Construction status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="[-webkit-tap-highlight-color:transparent] focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
                    >
                      <option value="">Construction Status</option>
                      <option>Ready to move</option>
                      <option>Under construction</option>
                      <option>Ready to build</option>
                    </select>
                  </label>
                  <label>
                    <span className="sr-only">Posted by</span>
                    <select
                      aria-label="Posted by"
                      value={postedBy}
                      onChange={(e) => setPostedBy(e.target.value)}
                      className="[-webkit-tap-highlight-color:transparent] focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
                    >
                      <option value="">Posted By</option>
                      <option>Owner</option>
                      <option>Dealer</option>
                      <option>Builder</option>
                    </select>
                  </label>
                  <button
                    className={`apply-property-filters ${propertySearchClasses.applyPropertyFilters}`}
                    onClick={search}
                  >
                    Search properties
                  </button>
                </div>
              </section>
            )}
            {suggestOpen && (
              <section
                className={cn(
                  `property-suggestions ${propertySearchClasses.propertySuggestions}`,
                  docked && "left-0!",
                )}
                id="property-suggestions"
                aria-label="Search suggestions"
              >
                {!location.trim() && recent.length > 0 && (
                  <>
                    <h3 className="m-0 font-display tracking-[-0.045em] font-[750]">
                      Recently searched
                    </h3>
                    {recent.slice(0, 3).map((item) => (
                      <button
                        key={item.url}
                        onClick={() => searchProperties(item.url)}
                        className={uiClasses.buttonReset}
                      >
                        <HistoryIcon />
                        <span>{item.label}</span>
                        <small>Recent search</small>
                      </button>
                    ))}
                  </>
                )}
                <h3 className="m-0 font-display tracking-[-0.045em] font-[750]">
                  {location.trim()
                    ? "Matching locations & properties"
                    : "Explore localities & properties"}
                </h3>
                {suggestions.map((item) => (
                  <button
                    key={item.kind + item.label}
                    onClick={() => chooseSuggestion(item)}
                    className={uiClasses.buttonReset}
                  >
                    <Icon
                      name={
                        item.kind === "Locality / City" ? "pin" : "building"
                      }
                      size={17}
                    />
                    <span>{item.label}</span>
                    <small>{item.kind}</small>
                  </button>
                ))}
                {!suggestions.length && (
                  <p className="m-0 leading-[1.7]">
                    No suggestions yet. Press Search to check all listings.
                  </p>
                )}
              </section>
            )}
          </div>
          {docked && (
            <div className={dockedNavbar.actions}>
              <button
                type="button"
                onClick={onPost}
                className={cn(uiClasses.buttonReset, dockedNavbar.post)}
                aria-label="Post property"
              >
                <Icon name="tag" size={18} />
                <span className="hidden lg:inline">Post property</span>
              </button>
              {user ? (
                <SiteLink
                  href="/account"
                  aria-label="My account"
                  className={cn(dockedNavbar.iconButton, dockedNavbar.account)}
                >
                  <Icon name="user" size={18} />
                  <span className="hidden xl:inline">My account</span>
                </SiteLink>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuth()}
                  aria-label="Login or register"
                  className={cn(dockedNavbar.iconButton, dockedNavbar.account)}
                >
                  <Icon name="user" size={18} />
                  <span className="hidden xl:inline">Log in</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className={dockedNavbar.iconButton}
                aria-label="Open navigation"
                aria-haspopup="dialog"
                aria-expanded={menuOpen}
              >
                <Icon name="menu" size={21} />
              </button>
            </div>
          )}
        </section>
      </div>
      {docked && menuOpen && (
        <NavigationMenu onClose={() => setMenuOpen(false)} />
      )}
      <div className={compact ? "w-full" : propertySearchClasses.centeredWidth}>
        <div
          className={`recent-searches ${propertySearchClasses.recentSearches}`}
        >
          <span className="recent-search-label flex items-center gap-1.5 max-[721px]:gap-1 [&_>_svg]:shrink-0 max-[721px]:[&_>_svg]:w-3.5 max-[721px]:[&_>_svg]:h-3.5">
            <HistoryIcon />
            Recent searches:
          </span>
          {recent.length ? (
            recent.slice(0, 3).map((item) => (
              <button
                className={`recent-chip ${propertySearchClasses.recentChip}`}
                key={item.url}
                onClick={() => searchProperties(item.url)}
              >
                <HistoryIcon />
                {item.label}
              </button>
            ))
          ) : (
            <span className="recent-placeholder text-[12px] text-[#8290a5] max-[721px]:text-[11px] max-[721px]:text-[#8090a6] max-[721px]:max-w-[none] max-[721px]:leading-[1.6]">
              Your searches will appear here
            </span>
          )}
          <button
            className={`recent-chip recent-view-all ${propertySearchClasses.viewHistory}`}
            disabled={!recent.length}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <HistoryIcon />
            {expanded ? "Hide searches" : "View all searches"}
          </button>
        </div>
        {expanded && (
          <section
            className={`recent-search-history ${propertySearchClasses.recentSearchHistory}`}
            aria-label="Recent search history"
          >
            <div>
              <h3 className="m-0 font-display tracking-[-0.045em] font-[750]">
                Your recent searches
              </h3>
              <button
                className={uiClasses.textButton}
                onClick={() => {
                  clearSearches();
                  setRecent([]);
                  setExpanded(false);
                }}
              >
                Clear history
              </button>
            </div>
            {recent.map((item) => (
              <button
                key={item.url}
                onClick={() => searchProperties(item.url)}
                className={uiClasses.buttonReset}
              >
                <HistoryIcon />
                <span>{item.label}</span>
                <Icon name="search" size={16} />
              </button>
            ))}
          </section>
        )}
      </div>
    </>
  );
}
function HistoryIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M3 11a9 9 0 1 1 2 7M3 5v6h6m3-5v6l4 2" />
    </svg>
  );
}

const dockedFocus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

const dockedNavbar = {
  bar: `fixed inset-x-0 top-0 z-[1] grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2
  border-b border-sky-300/25 bg-linear-to-r from-[#08192e] via-[#112d4c] to-[#0b2038]
  px-3 py-2 text-[#edce9e] shadow-[0_5px_24px_#0b274638]
  md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-x-5 md:py-3
  md:px-[max(1.5rem,calc((100%_-_1440px)/2))] 2xl:gap-x-7`,
  identity: `flex min-w-0 items-center gap-4 [&_.brand-logo]:w-32
  sm:[&_.brand-logo]:w-36 xl:[&_.brand-logo]:w-40`,
  location: `hidden xl:block [&_.city-pill]:max-w-33 [&_.city-pill]:rounded-lg
  [&_.city-pill]:border-white/15 [&_.city-pill]:bg-white/6 [&_.city-pill]:text-xs
  [&_.city-pill]:font-semibold [&_.city-pill]:text-[#edce9e] [&_.city-pill:hover]:border-[#edce9e]/50
  [&_.city-pill:hover]:bg-white/12 [&_.city-pill>svg]:shrink-0`,
  actions: "flex items-center justify-end gap-1.5 sm:gap-2 xl:gap-2.5",
  iconButton: `flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg
  border border-white/15 bg-white/6 text-[#edce9e] transition-colors
  hover:border-[#edce9e]/50 hover:bg-white/12 focus-visible:outline-2
  focus-visible:outline-offset-2 focus-visible:outline-sky-300`,
  account: `gap-2 whitespace-nowrap text-sm font-semibold
  xl:w-auto xl:border-transparent xl:bg-transparent xl:px-3`,
  post: `flex size-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap
  rounded-lg border border-[#edce9e]/40 bg-[#19364d] px-0 text-sm font-bold text-[#edce9e]
  transition-colors hover:border-[#edce9e]/70 hover:bg-[#24465e] lg:w-auto lg:px-3.5`,
  searchArea: `relative order-last col-span-2 min-w-0 w-full max-w-[820px]
  justify-self-center text-navy md:order-0 md:col-span-1`,
  form: `flex min-h-11 items-center gap-0.5 rounded-xl border border-transparent
  bg-white px-1 text-[#17365a] ring-1 ring-white/10 transition
  focus-within:border-sky-400 focus-within:ring-sky-400
  sm:min-h-12 sm:gap-1 sm:px-1.5`,
  category: `min-h-8 w-[72px] shrink-0 cursor-pointer rounded-md border-0
  bg-[#edf4fc] pl-1 text-xs font-bold
  sm:min-h-9 sm:w-25 sm:pl-2 ${dockedFocus}`,
  filters: `relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-md
  text-[#254c76] hover:bg-blue-100 [&.is-open]:bg-blue-100 [&>span]:sr-only
  [&>small]:absolute [&>small]:top-0 [&>small]:right-0 [&>small]:rounded-full
  [&>small]:bg-blue-700 [&>small]:px-1 [&>small]:text-[9px] [&>small]:text-white`,
  query: `min-w-0 flex-1 border-l border-slate-200 px-1.5 sm:px-2.5 [&>svg]:hidden
  [&_input]:h-9 [&_input]:w-full [&_input]:min-w-0 [&_input]:border-0
  [&_input]:bg-transparent [&_input]:text-base [&_input]:text-ellipsis
  sm:[&_input]:text-sm [&_input]:placeholder:text-xs sm:[&_input]:placeholder:text-sm
  [&_input]:placeholder:text-slate-600`,
  tools: `flex shrink-0 items-center gap-0.5 [&_button]:size-8
  max-[400px]:[&_button]:size-7 [&_button]:bg-transparent [&_button]:text-blue-700
  [&_button:hover]:bg-blue-100 [&_button.listening]:bg-rose-100
  [&_button.listening]:text-rose-700`,
  submit: `flex size-8 shrink-0 cursor-pointer items-center justify-center gap-1.5
  rounded-lg bg-[#12365e] text-sm font-bold text-[#edce9e] transition-colors hover:bg-[#1b5189]
  [&>span]:hidden [&>svg]:size-4 sm:size-9 xl:w-auto xl:px-3
  xl:[&>span]:inline ${dockedFocus}`,
};

// Tailwind utilities used by this component.
const propertySearchClasses = {
  centeredWidth: `mx-auto w-[min(1000px,_calc(100%_-_48px))]
max-[360px]:w-[calc(100%_-_28px)] min-[360px]:max-[781px]:w-[calc(100%_-_36px)]`,
  homeArea: "relative -mt-[70px] max-[721px]:-mt-[25px]",
  inlineArea: "relative mt-[25px] max-[721px]:mt-[22px]",
  scrim: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit border-0
disabled:opacity-[0.65] disabled:cursor-wait focus-visible:[outline:3px_solid_#51a6ff]
focus-visible:[outline-offset:4px] fixed top-0 right-0 bottom-0 left-0 bg-[#16314a27] bg-none z-[0]
cursor-default`,
  portalSearch: `bg-white bg-none rounded-[17px] shadow-[0_3px_9px_#00000035] overflow-visible border border-solid
border-[#edf0f4] relative z-[1] max-[721px]:bg-white max-[721px]:bg-none max-[721px]:rounded-[7px]
max-[721px]:shadow-[0_7px_13px_#183f6b1c] max-[721px]:border max-[721px]:border-solid
max-[721px]:border-[#a7d3ff]`,
  portalTabs: `flex items-stretch h-[68px] px-[21px] border-b border-solid border-b-[#eff1f6] gap-1
rounded-[15px_15px_0_0] bg-white bg-none max-[721px]:hidden max-[601px]:h-[57px]
min-[601px]:max-[781px]:h-[61px] max-[601px]:px-[9px] min-[601px]:max-[781px]:px-[13px]
min-[781px]:max-[1201px]:px-[15px] max-[601px]:gap-[7px] min-[601px]:max-[781px]:gap-3
max-[781px]:overflow-x-auto max-[781px]:justify-start max-[721px]:rounded-[9px_9px_0_0]
[&_>_button]:relative [&_>_button]:whitespace-nowrap [&_>_button]:[flex:1] [&_>_button]:py-0
[&_>_button]:px-2.5 [&_>_button]:text-[15px] [&_>_button]:text-[#50617e] [&_>_button]:font-[550]
[&_>_button]:tracking-[0.01em] max-[781px]:[&_>_button]:[flex:0_0_auto] max-[601px]:[&_>_button]:px-3
min-[601px]:max-[781px]:[&_>_button]:px-[11px] min-[781px]:max-[1201px]:[&_>_button]:px-2
max-[601px]:[&_>_button]:text-[13px] min-[601px]:max-[1201px]:[&_>_button]:text-[14px]
[&_>_button:hover]:text-[#0076d9] [&_>_button.selected]:text-[#112540]
[&_>_button.selected]:font-[750] [&_>_button.selected:after]:content-['']
[&_>_button.selected:after]:absolute [&_>_button.selected:after]:bottom-0
[&_>_button.selected:after]:h-[3px] [&_>_button.selected:after]:bg-[#0077dc]
[&_>_button.selected:after]:bg-none [&_>_button.selected:after]:left-[5px]
[&_>_button.selected:after]:right-[5px] [&_>_button.selected:after]:rounded-[3px_3px_0_0]
max-[601px]:[&_>_button.selected:after]:left-2.5 max-[601px]:[&_>_button.selected:after]:right-2.5
[&_>_.portal-post]:[flex:1.45] [&_>_.portal-post]:border-l [&_>_.portal-post]:border-solid
[&_>_.portal-post]:border-l-[#e3e7ee] [&_>_.portal-post]:my-[15px] [&_>_.portal-post]:ml-2.5
[&_>_.portal-post]:pl-[22px] [&_>_.portal-post]:flex [&_>_.portal-post]:items-center
[&_>_.portal-post]:justify-center [&_>_.portal-post]:gap-2
max-[781px]:[&_>_.portal-post]:[flex:0_0_auto] max-[781px]:[&_>_.portal-post]:ml-0
min-[781px]:max-[1201px]:[&_>_.portal-post]:ml-[5px] max-[781px]:[&_>_.portal-post]:px-4
min-[781px]:max-[1201px]:[&_>_.portal-post]:pl-3.5 max-[1025px]:[&_>_.portal-post]:text-[13px]`,
  portalPost: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer text-inherit
border-0 bg-transparent bg-none disabled:opacity-[0.65] disabled:cursor-wait
focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px] [&_>_span]:text-[10px]
[&_>_span]:font-[750] [&_>_span]:text-white [&_>_span]:bg-[#1ba567] [&_>_span]:bg-none
[&_>_span]:rounded-[2px] [&_>_span]:py-[3px] [&_>_span]:px-1 [&_>_span]:leading-[1]`,
  portalSearchRow: `flex items-center min-h-[70px] pr-4 max-[721px]:grid max-[721px]:min-h-[52px] max-[721px]:pr-[7px]
max-[721px]:flex-nowrap max-[721px]:py-0 max-[721px]:pl-0 max-[721px]:gap-0 max-[721px]:relative
max-[721px]:rounded-[7px] max-[721px]:[grid-template-columns:minmax(0,_1fr)_auto]`,
  selectTrigger: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer border-0 bg-none
disabled:opacity-[0.65] disabled:cursor-wait focus-visible:[outline:3px_solid_#51a6ff]
focus-visible:[outline-offset:4px]`,
  portalType: `flex items-center [flex:0_0_165px] self-stretch border-solid border-r-[#e9edf4] relative py-0 pr-5
pl-6 gap-1.5 max-[601px]:[flex:0_0_100%] max-[601px]:[border-right:0] max-[601px]:px-1
min-[601px]:max-[781px]:px-[15px] max-[781px]:basis-[150px] min-[781px]:max-[1025px]:basis-[155px]
min-[1025px]:max-[1201px]:basis-[160px] max-[381px]:min-h-10 min-[381px]:max-[601px]:min-h-[43px]
max-[601px]:border-b max-[601px]:border-solid max-[601px]:border-b-[#edf1f5] max-[601px]:mb-1
max-[601px]:justify-start [&_select]:appearance-none [&_select]:min-w-0 [&_select]:w-full
[&_select]:py-[15px] [&_select]:px-0 [&_select]:border-0 [&_select]:bg-white [&_select]:bg-none
[&_select]:text-[14px] [&_select]:text-[#50617f] [&_select]:[outline-offset:3px]
[&_select]:cursor-pointer [&_select]:font-[550] max-[601px]:[&_select]:w-[140px]
max-[601px]:[&_select]:py-2.5 max-[601px]:[&_select]:bg-transparent max-[601px]:[&_select]:bg-none
max-[601px]:[&_select]:text-[12px] [&_select:disabled]:opacity-[1] [&_select:disabled]:text-[#50617f]
[&_select:disabled]:cursor-default max-[601px]:[&_>_svg]:w-3.5 justify-between bg-none text-[13px]
font-semibold leading-[1.5] text-left min-w-0 max-[721px]:justify-start max-[721px]:bg-[#f9fcff]
max-[721px]:bg-none max-[360px]:text-[11px] min-[360px]:max-[721px]:text-[12px] max-[721px]:flex
max-[721px]:items-center max-[721px]:gap-[9px] max-[721px]:w-full max-[721px]:min-h-[37px]
max-[721px]:border-0 max-[721px]:border-solid max-[721px]:border-b-[#e8eff7] max-[721px]:py-2
max-[721px]:px-3 max-[721px]:rounded-[7px_7px_0_0] max-[721px]:max-w-[none] max-[721px]:m-0
max-[721px]:[grid-column:1/-1] [&_>_span]:whitespace-nowrap [&_>_span]:overflow-hidden
[&_>_span]:text-ellipsis [&_>_svg]:shrink-0 [&.is-open_>_svg]:[transform:rotate(180deg)]
[&_>_small]:text-[10px] [&_>_small]:bg-[#e0f1ff] [&_>_small]:bg-none [&_>_small]:text-[#0076d4]
[&_>_small]:py-0.5 [&_>_small]:px-[5px] [&_>_small]:rounded-[10px]`,
  portalQuery: `[flex:1] min-w-[100px] flex items-center gap-3 py-0 px-[22px] text-[#4b6487] max-[721px]:min-w-0
max-[721px]:gap-0 min-[721px]:max-[781px]:gap-[9px] max-[721px]:pr-1
min-[721px]:max-[781px]:px-[15px] min-[781px]:max-[1201px]:px-4.5 max-[721px]:pl-10
max-[721px]:min-h-[51px] max-[721px]:[grid-column:1] max-[721px]:[grid-row:2] [&_input]:w-full
[&_input]:min-w-0 [&_input]:py-4.5 [&_input]:px-0 [&_input]:border-0 [&_input]:[outline:0]
[&_input]:text-[14px] [&_input]:text-[#183c68] [&_input]:bg-transparent [&_input]:bg-none
max-[721px]:[&_input]:py-[11px] max-[721px]:[&_input]:text-[16px]
min-[721px]:max-[781px]:[&_input]:text-[13px] max-[721px]:[&_input]:h-[50px]
max-[721px]:[&_input]:text-ellipsis [&_input::placeholder]:text-[12px]
[&_input::placeholder]:text-[#62738e] [&_input::placeholder]:opacity-[1]
min-[721px]:max-[781px]:[&_input::placeholder]:text-[11px]
max-[721px]:[&_input::placeholder]:text-[#182d46] focus-within:shadow-[inset_0_-2px_#b5d9ff]
max-[721px]:focus-within:shadow-none max-[601px]:[&_>_svg]:w-[17px] max-[721px]:[&_>_svg]:hidden
max-[721px]:[&_input::-webkit-search-cancel-button]:cursor-pointer`,
  portalTools: `flex gap-3 mr-[17px] max-[721px]:gap-0 min-[721px]:max-[781px]:gap-1.5
min-[781px]:max-[1025px]:gap-[7px] min-[1025px]:max-[1201px]:gap-2 max-[721px]:m-0
min-[721px]:max-[781px]:mr-2.5 min-[781px]:max-[1201px]:mr-[13px] max-[721px]:shrink-0
max-[721px]:[grid-column:2] max-[721px]:[grid-row:2] max-[721px]:[&_.search-in-city]:flex
max-[721px]:[&_.search-in-city]:w-8 max-[721px]:[&_.search-in-city]:h-[44px]
max-[721px]:[&_.search-tool]:flex max-[721px]:[&_.search-tool]:w-[36px]
max-[721px]:[&_.search-tool]:h-[44px] max-[721px]:[&_.search-tool]:bg-transparent
max-[721px]:[&_.search-tool]:bg-none max-[721px]:[&_.search-tool]:text-[#0087e7]
max-[721px]:[&_.search-tool_>_svg]:w-5 max-[721px]:[&_.search-tool_>_svg]:h-5
max-[721px]:[&_.search-tool.listening]:bg-[#fff0f2] max-[721px]:[&_.search-tool.listening]:bg-none
max-[721px]:[&_.search-tool.listening]:rounded-[7px]
max-[721px]:[&_.search-tool.listening]:text-[#dc2948] max-[721px]:[&_.search-in-city_>_svg]:w-[19px]`,
  tool: `flex items-center justify-center rounded-full w-10 h-10 bg-none max-[601px]:w-[29px]
min-[601px]:max-[1025px]:w-[35px] max-[601px]:h-[29px] min-[601px]:max-[1025px]:h-[35px]
hover:bg-[#dfedff] hover:bg-none [&.listening]:bg-[#ffe4e7] [&.listening]:bg-none
[&.listening]:text-[#c92240] max-[601px]:[&_>_svg]:w-[17px] [&.is-locating]:bg-[#dbeefe]
[&.is-locating]:bg-none [&.is-locating]:text-[#006fd0] [&.is-locating]:cursor-progress
[&.is-locating_>_svg]:animate-location-pulse-2 motion-reduce:[&.is-locating_>_svg]:animate-none`,
  portalSubmit: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer border-0
disabled:opacity-[0.65] disabled:cursor-wait focus-visible:[outline:3px_solid_#51a6ff]
focus-visible:[outline-offset:4px] bg-[#007ce0] bg-none text-white rounded-[4px] min-h-[37px]
text-[14px] font-[750] py-2 px-4.5 shadow-[0_2px_4px_#0075cc20] max-[721px]:bg-transparent
max-[721px]:bg-none max-[721px]:text-[#8a9ab1] max-[721px]:rounded-[6px] max-[721px]:min-h-[44px]
max-[601px]:text-[12px] max-[721px]:p-0 max-[721px]:shadow-none max-[721px]:absolute
max-[721px]:left-0.5 max-[721px]:top-[41px] max-[721px]:flex max-[721px]:items-center
max-[721px]:justify-center max-[721px]:w-[37px] max-[721px]:h-[44px] hover:bg-[#0066be] hover:bg-none
max-[721px]:hover:bg-[#eef6ff] max-[721px]:hover:bg-none max-[721px]:hover:text-[#0079d8]
[&_>_svg]:hidden max-[721px]:[&_>_svg]:block max-[721px]:[&_>_svg]:w-5 max-[721px]:[&_>_svg]:h-5
max-[721px]:[&_>_span]:hidden`,
  notice: `m-0 leading-[1.7] py-2.5 px-6 text-[12px] text-[#3b648e] bg-[#f1f8ff] bg-none border-t border-solid
border-t-[#deedfc] max-[721px]:px-3 max-[721px]:rounded-[0_0_7px_7px] max-[721px]:leading-[1.6]`,
  residentialFilterPanel: `absolute left-[-1px] right-[-1px] top-[calc(100%_-_1px)] z-[5] bg-white bg-none py-6 px-7 border
border-solid border-[#e4ecf5] [border-top:0] rounded-[0_0_17px_17px] shadow-[0_12px_20px_#183b5b18]
max-[721px]:py-5 max-[721px]:px-[15px] max-[721px]:rounded-[0_0_12px_12px] max-[721px]:max-h-[65dvh]
max-[721px]:overflow-y-auto`,
  filterPanelHeading: `flex justify-between items-center mb-[22px] gap-[15px] max-[721px]:mb-5 [&_h2]:text-[16px]
[&_h2]:tracking-[0] max-[721px]:[&_h2]:text-[15px] [&_.text-link]:text-[12px] [&_.text-link]:p-0
max-[721px]:[&_.text-link]:text-[11px]`,
  residentialCheckboxes: `grid [grid-template-columns:repeat(3,_minmax(0,_1fr))] gap-[19px_25px]
max-[360px]:[grid-template-columns:1fr]
min-[360px]:max-[721px]:[grid-template-columns:repeat(2,_minmax(0,_1fr))] max-[721px]:gap-[17px_12px]
min-[721px]:max-[1001px]:gap-[17px] [&_>_label]:flex [&_>_label]:items-center [&_>_label]:gap-2
[&_>_label]:text-[13px] [&_>_label]:leading-[1.5] [&_>_label]:text-[#476181] [&_>_label]:min-h-[22px]
[&_>_label]:cursor-pointer max-[721px]:[&_>_label]:items-start
min-[360px]:max-[721px]:[&_>_label]:text-[12px] [&_input]:w-4 [&_input]:h-4 [&_input]:m-0
[&_input]:shrink-0 [&_input]:accent-[#0082dd] max-[721px]:[&_input]:mt-0.5
max-[721px]:[&_input]:min-w-4 max-[721px]:[&_input]:min-h-4`,
  commercialSwitch: `text-[12px] text-[#57718b] border-b border-solid border-b-[#e7edf5] mt-[27px] pb-5 leading-[1.7]
max-[721px]:text-[11px] max-[721px]:mt-[23px] [&_button]:p-0 [&_button]:text-[#007fe7]
[&_button]:text-[12px] [&_button]:font-semibold max-[721px]:[&_button]:text-[11px]`,
  advancedSearchFilters: `flex items-center flex-wrap gap-[11px] pt-[21px] max-[721px]:grid max-[721px]:gap-2.5
min-[721px]:max-[1001px]:gap-2 max-[721px]:pt-4.5
max-[721px]:[grid-template-columns:repeat(2,_minmax(0,_1fr))] [&_>_label]:min-w-0
max-[721px]:[&_>_label]:w-full [&_select]:border [&_select]:border-solid [&_select]:border-[#e1e8f1]
[&_select]:rounded-[24px] [&_select]:py-2 [&_select]:px-3 [&_select]:text-[12px]
[&_select]:text-[#536a88] [&_select]:bg-white [&_select]:bg-none [&_select]:max-w-full
[&_select]:cursor-pointer max-[721px]:[&_select]:rounded-[7px] max-[1001px]:[&_select]:py-[9px]
max-[721px]:[&_select]:px-2.5 min-[721px]:max-[1001px]:[&_select]:px-[9px]
max-[721px]:[&_select]:text-[16px] min-[721px]:max-[1001px]:[&_select]:text-[11px]
max-[721px]:[&_select]:w-full max-[721px]:[&_select]:min-w-0`,
  applyPropertyFilters: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer border-0
disabled:opacity-[0.65] disabled:cursor-wait focus-visible:[outline:3px_solid_#51a6ff]
focus-visible:[outline-offset:4px] ml-auto py-2.5 px-[15px] bg-[#007ae1] bg-none text-white
rounded-[6px] text-[12px] font-[650] min-h-[37px] max-[721px]:mx-0 max-[721px]:text-[13px]
max-[721px]:min-h-[42px] max-[721px]:[grid-column:1/-1] max-[721px]:mt-[3px] max-[721px]:mb-0`,
  propertySuggestions: `absolute top-full left-[165px] right-0 z-[6] bg-white bg-none border border-solid border-[#e1eaf4]
rounded-[0_0_12px_12px] py-[15px] px-3 shadow-[0_10px_22px_#12375c18] max-h-[min(450px,_55dvh)]
overflow-auto max-[721px]:left-0 max-[721px]:py-2.5 max-[721px]:px-1.5 max-[721px]:max-h-[48dvh]
[&_h3]:text-[11px] [&_h3]:text-[#8a9caf] [&_h3]:tracking-[0.04em] [&_h3]:uppercase [&_h3]:pt-[7px]
[&_h3]:px-3 [&_h3]:pb-2.5 [&_h3]:font-semibold max-[721px]:[&_h3]:text-[10px]
max-[721px]:[&_h3]:px-[9px] [&_>_button]:w-full [&_>_button]:min-h-[45px] [&_>_button]:flex
[&_>_button]:items-center [&_>_button]:text-left [&_>_button]:gap-[11px] [&_>_button]:py-2.5
[&_>_button]:px-3 [&_>_button]:rounded-[7px] [&_>_button]:text-[13px] [&_>_button]:text-[#355778]
max-[721px]:[&_>_button]:gap-[9px] max-[721px]:[&_>_button]:py-[11px]
max-[721px]:[&_>_button]:px-[9px] max-[721px]:[&_>_button]:text-[12px]
max-[721px]:[&_>_button]:flex-wrap [&_>_button:hover]:bg-[#eff7ff] [&_>_button:hover]:bg-none
[&_>_button_>_svg]:text-[#2989c8] [&_>_button_>_svg]:shrink-0 [&_>_button_>_span]:min-w-0
[&_>_button_>_span]:overflow-hidden [&_>_button_>_span]:text-ellipsis
[&_>_button_>_span]:whitespace-nowrap max-[721px]:[&_>_button_>_span]:[flex:1]
max-[721px]:[&_>_button_>_span]:max-w-full [&_>_button_>_small]:text-[10px]
[&_>_button_>_small]:text-[#8b9cb1] [&_>_button_>_small]:ml-auto
[&_>_button_>_small]:whitespace-nowrap max-[721px]:[&_>_button_>_small]:text-[9px]
max-[360px]:[&_>_button_>_small]:hidden [&_>_p]:py-3.5 [&_>_p]:px-3 [&_>_p]:text-[13px]
[&_>_p]:text-[#7a8fa7]`,
  recentSearches: `flex items-center justify-center gap-[9px] min-h-[62px] flex-wrap py-[13px] px-2.5
max-[721px]:justify-start max-[721px]:gap-2 max-[721px]:min-h-[60px] max-[721px]:flex-nowrap
max-[721px]:pt-4 max-[721px]:px-0 max-[721px]:pb-0 max-[721px]:overflow-x-auto
max-[721px]:[scrollbar-width:none] [&_>_span:first-child]:text-[12px]
[&_>_span:first-child]:font-semibold [&_>_span:first-child]:text-[#8996aa]
[&_>_span:first-child]:mr-3 max-[721px]:[&_>_span:first-child]:text-[10px]
max-[721px]:[&_>_span:first-child]:font-normal max-[721px]:[&_>_span:first-child]:text-[#7a8da8]
max-[721px]:[&_>_span:first-child]:m-0 max-[721px]:[&_>_span:first-child]:leading-[1.4]
max-[721px]:[&_>_span:first-child]:w-[58px] max-[721px]:[&_>_span:first-child]:shrink-0
max-[721px]:[&::-webkit-scrollbar]:hidden [&_.recent-chip]:max-w-[300px]
[&_.recent-chip]:whitespace-nowrap [&_.recent-chip]:overflow-hidden [&_.recent-chip]:text-ellipsis
[&_.recent-chip]:min-w-0 [&_.recent-chip]:shrink-0 max-[721px]:[&_.recent-chip]:max-w-[230px]`,
  recentChip: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer bg-transparent
bg-none disabled:opacity-[0.65] disabled:cursor-wait focus-visible:[outline:3px_solid_#51a6ff]
focus-visible:[outline-offset:4px] border border-solid border-[#e5eaf2] rounded-[25px] py-[9px] px-3
text-[13px] text-[#556985] flex gap-[7px] items-center max-[721px]:rounded-[7px] max-[721px]:py-2
max-[721px]:px-[11px] max-[721px]:text-[12px] max-[721px]:text-[#193b62] max-[601px]:gap-[5px]
max-[721px]:min-h-[38px] max-[721px]:whitespace-nowrap max-[721px]:border-[#d1e8ff]
max-[721px]:shrink-0 hover:bg-[#f3f8ff] hover:bg-none hover:border-[#bcd7f7]
max-[721px]:[&_>_svg]:hidden`,
  viewHistory: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer bg-transparent
bg-none focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px] border
border-solid border-[#e5eaf2] rounded-[25px] py-[9px] px-3 text-[13px] text-[#556985] flex gap-[7px]
items-center max-[721px]:rounded-[7px] max-[721px]:py-2 max-[721px]:px-[11px] max-[721px]:text-[12px]
max-[721px]:text-[#193b62] max-[601px]:gap-[5px] max-[721px]:min-h-[38px]
max-[721px]:whitespace-nowrap max-[721px]:border-[#d1e8ff] max-[721px]:shrink-0 hover:bg-[#f3f8ff]
hover:bg-none hover:border-[#bcd7f7] max-[721px]:[&_>_svg]:hidden shrink-0 disabled:cursor-default
disabled:opacity-[0.45]`,
  recentSearchHistory: `bg-white bg-none border border-solid border-[#e0eaf5] rounded-[12px] p-4.5
shadow-[0_7px_20px_#173a5710] max-h-[340px] overflow-auto mb-5 max-[721px]:p-3.5 max-[721px]:mt-3
[&_>_div]:flex [&_>_div]:justify-between [&_>_div]:items-center [&_>_div]:mb-3 [&_>_div]:gap-[15px]
max-[721px]:[&_>_div]:gap-2.5 [&_h3]:text-[15px] [&_h3]:tracking-[0] max-[721px]:[&_h3]:text-[14px]
[&_.text-link]:text-[12px] max-[721px]:[&_.text-link]:text-[11px] [&_>_button]:flex
[&_>_button]:items-center [&_>_button]:gap-3 [&_>_button]:py-[13px] [&_>_button]:px-2.5
[&_>_button]:border-b [&_>_button]:border-solid [&_>_button]:border-b-[#eff3f9]
[&_>_button]:text-[13px] [&_>_button]:text-[#426588] [&_>_button]:text-left [&_>_button]:w-full
max-[721px]:[&_>_button]:text-[12px] [&_>_button_>_span]:[flex:1] [&_>_button_>_span]:min-w-0
[&_>_button_>_span]:[overflow-wrap:anywhere] [&_>_button:hover]:bg-[#f4f9ff]
[&_>_button:hover]:bg-none`,
};
