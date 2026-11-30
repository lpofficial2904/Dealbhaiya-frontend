"use client";

import { cn, navigate } from "../lib";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import PropertySearch from "./PropertySearch";
import PropertyCard from "./PropertyCard";
import HomeBanner from "./HomeBanner";
import HomeContentSections from "./HomeContentSections";
import useWebsite from "../hooks/useWebsite";
import PropertyListings from "./PropertyListings";
import { uiClasses } from "../tailwindClasses";
import SiteLink from "./SiteLink";
import { RecentlyViewed } from "./BuyerDashboard";

export default function HomePage() {
  const {
    properties,
    saved,
    saveProperty: onSave,
    postProperty: onPost,
    openService: onService,
    user,
    openAuth: onAuth,
    site,
    homeSearch,
    searchProperties,
    clearHomeSearch,
  } = useWebsite();
  const resultsRef = useRef(null);
  useEffect(() => {
    if (!homeSearch) return;
    resultsRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
    resultsRef.current?.focus({ preventScroll: true });
  }, [homeSearch]);
  const config = site.home;
  const text = config.text;
  const hasHero =
    config.visibility.hero &&
    config.banners.some(
      (b) =>
        b.active && (b.image || properties.some((p) => p.id === b.propertyId)),
    );
  const [category, setCategory] = useState("All");
  const featured = properties
    .filter(
      (p) =>
        p.purpose === "buy" &&
        (config.featuredMode !== "selected" || p.isFeatured) &&
        (category === "All" || p.type === category),
    )
    .slice(0, config.featuredLimit);
  return (
    <div
      className={cn(
        `market-home ${homePageClasses.marketHome}` +
          (hasHero ? "" : " no-hero"),
      )}
    >
      {hasHero && <HomeBanner config={config} properties={properties} />}
      {!hasHero && (
        <h1 className="font-display tracking-[-0.045em] font-extrabold sr-only">
          {config.text.heroHeadline}
        </h1>
      )}
      <PropertySearch
        key={homeSearch?.id || "browse"}
        initial={homeSearch?.filters || {}}
        properties={properties}
        onPost={onPost}
      />
      <div
        className={`page-container home-discovery ${homePageClasses.pageContainer}`}
      >
        <div className="discovery-main max-[1101px]:min-w-0">
          <SiteLink
            href="/assistant"
            className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d5b579]/40 bg-[#10283a] p-5 text-white hover:bg-[#17374d]"
          >
            <span>
              <span className="text-xs font-bold tracking-widest text-[#edce9e] uppercase">
                Hindi / English / Hinglish
              </span>
              <strong className="mt-2 block text-xl">
                Boliye, aapko kaisa ghar chahiye?
              </strong>
              <span className="mt-1 block text-sm text-slate-300">
                Jaipur mein 50 lakh ke andar 3 BHK, school aur hospital ke paas.
              </span>
            </span>
            <span className="rounded-lg bg-[#edce9e] px-4 py-3 text-sm font-bold text-navy">
              Try search assistant
            </span>
          </SiteLink>
          <section
            aria-label="Property research tools"
            className="mb-6 grid gap-3 sm:grid-cols-3"
          >
            {[
              [
                "area",
                "Compare homes",
                "Find the right fit, side by side.",
                "/compare",
              ],
              [
                "pin",
                "Explore localities",
                "Asking prices & community reviews.",
                "/insights",
              ],
              [
                "search",
                "Your search alerts",
                "Keep track of new matching listings.",
                "/account#search-alerts",
              ],
            ].map(([icon, title, description, href]) => (
              <SiteLink
                key={href}
                href={href}
                className="group flex items-start gap-3 rounded-xl border border-line bg-white p-4 transition-colors hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#10283a] text-[#edce9e]">
                  <Icon name={icon} size={18} />
                </span>
                <span>
                  <strong className="block text-sm font-bold text-navy group-hover:text-brand">
                    {title}
                  </strong>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-500">
                    {description}
                  </span>
                </span>
              </SiteLink>
            ))}
          </section>
          <section
            className={`continue-section ${homePageClasses.continueSection}`}
          >
            <SiteLink
              href="/matches"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d8bb87]/50 bg-[#10283a] p-5 text-white transition-colors hover:bg-[#18394e]"
            >
              <span>
                <span className="block text-xs font-bold tracking-widest text-[#edce9e] uppercase">
                  Your property brief
                </span>
                <strong className="mt-2 block text-xl">
                  Find homes that match your priorities
                </strong>
                <span className="mt-1 block text-sm text-slate-300">
                  Explainable matches, budget control and a shortlist built
                  around you.
                </span>
              </span>
              <span className="rounded-lg bg-[#edce9e] px-4 py-3 text-sm font-bold text-navy">
                Find my matches
              </span>
            </SiteLink>
            <p className="m-0 leading-[1.7]">{text.continueTitle}</p>
            <div className={`continue-pills ${homePageClasses.continuePills}`}>
              <button
                onClick={() => searchProperties("/properties?purpose=buy")}
                className={uiClasses.buttonReset}
              >
                <Icon name="search" size={19} />
                {text.nationwideButton}
              </button>
              <button
                onClick={() =>
                  searchProperties(
                    "/properties?purpose=buy&location=" +
                      encodeURIComponent(site.brand.city),
                  )
                }
                className={uiClasses.buttonReset}
              >
                <span>
                  <Icon name="building" size={19} />
                </span>
                Buy in {site.brand.city}
              </button>
              <a
                href="#home-localities"
                className="[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit no-underline focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
              >
                <Icon name="pin" size={19} />
                {text.exploreLocalities}
              </a>
            </div>
          </section>
          {homeSearch ? (
            <section
              ref={resultsRef}
              id="home-search-results"
              aria-label="Property search results"
              tabIndex={-1}
              className="scroll-mt-6 outline-none min-[721px]:scroll-mt-14"
            >
              <PropertyListings
                key={homeSearch.id}
                embedded
                properties={properties}
                saved={saved}
                onSave={onSave}
                onPost={onPost}
                query={homeSearch.query}
                onReset={clearHomeSearch}
              />
            </section>
          ) : (
            config.visibility.featured && (
              <section
                className={`recommended-section ${homePageClasses.recommendedSection}`}
              >
                <div className={`section-top ${uiClasses.sectionHeading}`}>
                  <div>
                    <h2 className="premium-heading m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-gold">
                      {config.text.featuredTitle}
                    </h2>

                    <p className="m-0 leading-[1.7]">
                      {config.text.featuredSubtitle}
                    </p>
                  </div>
                  <a
                    className={uiClasses.inlineLink}
                    href="/properties"
                    onClick={(e) => {
                      e.preventDefault();
                      searchProperties("/properties");
                    }}
                  >
                    {text.viewAllProperties}
                  </a>
                </div>

                <div
                  className={`category-tabs ${homePageClasses.categoryTabs}`}
                  aria-label="Filter recommended properties"
                >
                  {["All", ...config.featuredCategories].map((c) => (
                    <button
                      key={c}
                      className={cn(
                        uiClasses.buttonReset,
                        category === c ? "active" : "",
                      )}
                      aria-pressed={category === c}
                      onClick={() => setCategory(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                <div className={`property-grid ${uiClasses.propertyGrid}`}>
                  {featured.map((p) => (
                    <PropertyCard
                      key={p.id}
                      property={p}
                      saved={saved.includes(p.id)}
                      onSave={onSave}
                    />
                  ))}
                </div>

                {!featured.length && (
                  <div className={`empty-state ${uiClasses.emptyStateCompact}`}>
                    <Icon name="building" size={35} />

                    <h3 className="m-0 font-display tracking-[-0.045em] font-[750]">
                      {text.emptyTitle}
                    </h3>

                    <p className="m-0 leading-[1.7]">{text.emptyDescription}</p>
                  </div>
                )}
                <p className="mx-0 mb-0 sample-note text-[0.75rem] text-[#8c97a6] mt-4.5 leading-[1.7] max-[721px]:mt-4">
                  {config.text.sampleNote}
                </p>
              </section>
            )
          )}
        </div>
        <aside className="discovery-sidebar border border-solid border-[#e5ebf4] rounded-[9px] py-[26px] px-5 max-[781px]:hidden [&_>_h3]:text-[12px] [&_>_h3]:tracking-[0] [&_>_h3]:mb-[15px]">
          <div
            className={`activity-profile ${homePageClasses.activityProfile}`}
          >
            <span className="profile-avatar flex items-center justify-center w-[38px] h-[38px] rounded-full bg-[#daf3e6] bg-none text-[#12a95c] text-[13px] font-[750]">
              {user ? (
                user.name.slice(0, 1).toUpperCase()
              ) : (
                <Icon name="user" size={21} />
              )}
            </span>
            <div>
              <strong>
                {user
                  ? user.name.split(" ")[0]
                  : text.welcomeTitle.replace("{brand}", site.brand.name)}
              </strong>
              <p className="m-0 leading-[1.7]">
                {user ? text.memberSubtitle : text.welcomeSubtitle}
              </p>
            </div>
          </div>
          <h3 className="m-0 font-display tracking-[-0.045em] font-[750]">
            {text.activityTitle}
          </h3>

          <button
            className={`activity-tile ${homePageClasses.activityTile}`}
            onClick={() => navigate("/saved")}
          >
            <strong>{saved.length}</strong>

            <span>{text.savedLabel}</span>

            <Icon name="heart" size={19} />
          </button>

          <div className={`activity-help ${homePageClasses.activityHelp}`}>
            <Icon name="home" size={26} />

            <h3 className="m-0 font-display tracking-[-0.045em] font-[750]">
              {text.activityHeading}
            </h3>

            <p className="m-0 leading-[1.7]">{text.activityDescription}</p>

            <button
              className={`button button-small ${homePageClasses.accountButton}`}
              onClick={() => (user ? navigate("/account") : onAuth())}
            >
              {user ? text.dashboardButton : text.loginButton}
            </button>
          </div>

          <button
            className={`sidebar-post ${homePageClasses.sidebarPost}`}
            onClick={onPost}
          >
            {text.sidebarPostTitle}
            <strong>{text.sidebarPostButton}</strong>
          </button>
        </aside>
      </div>

      <div className="mx-auto max-w-[1320px] px-5 pb-6 sm:px-8">
        <RecentlyViewed />
      </div>
      <HomeContentSections
        config={config}
        brand={site.brand}
        onPost={onPost}
        onService={onService}
        onSearch={searchProperties}
      />
    </div>
  );
}

// Tailwind utilities used by this component.
const homePageClasses = {
  marketHome: `bg-white bg-none [&_.property-promo]:h-[var(--banner-desktop,_440px)]
max-[721px]:[&_.property-promo]:h-[var(--banner-mobile,_248px)] [&.no-hero_.home-search-area]:mt-7
max-[721px]:[&_.promo-picture]:h-[calc(var(--banner-mobile,_248px)_-_44px)]`,
  pageContainer: `mx-auto max-[721px]:w-[calc(100%_-_36px)] min-[721px]:max-[1201px]:w-[calc(100%_-_64px)]
w-[min(1210px,_calc(100%_-_72px))] grid [grid-template-columns:minmax(0,_1fr)_300px] gap-[30px]
mt-[15px] mb-[55px] items-start max-[360px]:w-[calc(100%_-_32px)]
min-[360px]:max-[721px]:w-[calc(100%_-_40px)] min-[721px]:max-[1025px]:w-[calc(100%_-_48px)]
max-[721px]:block max-[781px]:[grid-template-columns:1fr]
min-[781px]:max-[1025px]:[grid-template-columns:minmax(0,_1fr)_245px]
min-[1025px]:max-[1201px]:[grid-template-columns:minmax(0,_1fr)_270px] max-[1025px]:gap-5
min-[1025px]:max-[1201px]:gap-[25px] max-[721px]:mt-[45px] min-[721px]:max-[781px]:mt-[13px]
min-[1700px]:mt-5 max-[721px]:mb-10 max-[1101px]:min-w-0`,
  continueSection: `pt-0 px-0 pb-[22px] border-b border-solid border-b-[#edf0f5] mb-[26px] max-[601px]:pb-5
max-[601px]:mb-[25px] max-[721px]:hidden [&_>_p]:text-[14px] [&_>_p]:font-[650]
[&_>_p]:text-[#8a97aa] [&_>_p]:mb-3.5 max-[601px]:[&_>_p]:text-[12px] max-[601px]:[&_>_p]:mb-3`,
  continuePills: `inline-flex border border-solid border-[#e6ebf2] rounded-[30px] items-center max-w-full
[&_button]:flex [&_button]:items-center [&_button]:gap-2.5 [&_button]:py-2 [&_button]:px-[17px]
[&_button]:text-[14px] [&_button]:text-[#17355b] [&_button]:min-h-[45px] [&_button]:border
[&_button]:border-solid [&_button]:border-[#e3efff] [&_button]:rounded-[30px]
[&_button]:shadow-[0_1px_4px_#b3d8ff60] [&_button]:font-[650] [&_button]:bg-white [&_button]:bg-none
[&_button]:m-[-1px] max-[601px]:[&_button]:gap-[7px] max-[601px]:[&_button]:py-[7px]
max-[601px]:[&_button]:px-3 max-[601px]:[&_button]:text-[12px] max-[601px]:[&_button]:min-h-[43px]
[&_a]:flex [&_a]:items-center [&_a]:gap-2.5 [&_a]:py-2 [&_a]:px-[17px] [&_a]:text-[14px]
[&_a]:text-[#5b6d89] [&_a]:min-h-[45px] max-[601px]:[&_a]:gap-[7px] max-[601px]:[&_a]:py-[7px]
max-[601px]:[&_a]:px-3 max-[601px]:[&_a]:text-[12px] max-[601px]:[&_a]:min-h-[43px]
[&_button_>_span]:text-[#63b9f3] [&_button_>_span]:bg-[#eff9ff] [&_button_>_span]:bg-none
[&_button_>_span]:rounded-full [&_button_>_span]:p-[5px] [&_button_>_span]:flex
max-[601px]:[&_button_>_span]:p-1 [&_a_>_svg]:text-[#8396b0]`,
  recommendedSection: `[&_.section-top]:mb-[21px] max-[721px]:[&_.section-top]:mb-[17px] max-[721px]:[&_.section-top]:mt-0
max-[721px]:[&_.section-top]:mx-0 max-[721px]:[&_.section-top]:block
min-[721px]:max-[1101px]:[&_.section-top]:flex-wrap [&_h2]:text-[25px] [&_h2]:tracking-[-0.4px]
max-[360px]:[&_h2]:text-[19px] min-[360px]:max-[721px]:[&_h2]:text-[21px]
max-[721px]:[&_h2]:tracking-[-0.5px] max-[721px]:[&_h2]:leading-[1.4] [&_.section-top_p]:text-[13px]
[&_.section-top_p]:text-[#8591a5] max-[721px]:[&_.section-top_p]:text-[#8798b1]
max-[721px]:[&_.section-top_p]:max-w-[none] max-[721px]:[&_.section-top_p]:mt-[3px]
[&_.property-grid]:[grid-template-columns:repeat(2,_minmax(0,_1fr))] [&_.property-grid]:gap-5
max-[721px]:[&_.property-grid]:[grid-template-columns:none]
min-[1700px]:[&_.property-grid]:[grid-template-columns:repeat(3,_minmax(0,_1fr))]
max-[721px]:[&_.property-grid]:gap-2.5 max-[721px]:[&_.property-grid]:grid
max-[721px]:[&_.property-grid]:[grid-auto-flow:column]
max-[721px]:[&_.property-grid]:[grid-auto-columns:minmax(175px,56%)] max-[721px]:[&_.property-grid]:overflow-x-auto
max-[721px]:[&_.property-grid]:[scroll-snap-type:x_mandatory]
max-[721px]:[&_.property-grid]:[overscroll-behavior-x:contain]
max-[721px]:[&_.property-grid]:scroll-px-0 max-[721px]:[&_.property-grid]:pt-0
max-[721px]:[&_.property-grid]:px-px max-[721px]:[&_.property-grid]:pb-3
max-[721px]:[&_.property-grid]:[scrollbar-width:thin] [&_.category-tabs_button]:text-[12px]
[&_.category-tabs_button]:py-2 [&_.category-tabs_button]:px-[15px]
max-[601px]:[&_.category-tabs_button]:px-[13px]
min-[721px]:max-[1101px]:[&_.category-tabs_button]:shrink-0 [&_.category-tabs]:mb-5
[&_.category-tabs]:gap-2 max-[721px]:[&_.category-tabs]:hidden
min-[721px]:max-[1101px]:[&_.category-tabs]:flex-nowrap
min-[721px]:max-[1101px]:[&_.category-tabs]:overflow-x-auto
min-[721px]:max-[1101px]:[&_.category-tabs]:[scrollbar-width:thin]
max-[601px]:[&_.section-top_>_.text-link]:text-[11px]
max-[601px]:[&_.section-top_>_.text-link]:pt-[5px]
max-[601px]:[&_.section-top_>_.text-link]:max-w-[85px]
max-[721px]:[&_.section-top_>_.text-link]:hidden
max-[721px]:[&_.property-card]:snap-start max-[721px]:[&_.sample-note]:text-[11px]
max-[721px]:[&_.sample-note]:leading-[1.7]`,
  categoryTabs: `flex gap-[9px] mt-0 mx-0 mb-[25px] flex-wrap max-[721px]:gap-[7px] max-[721px]:mb-5
max-[721px]:flex-nowrap max-[721px]:overflow-x-auto max-[721px]:pb-[5px] [&_button]:border
[&_button]:border-solid [&_button]:border-[#e1e8f3] [&_button]:rounded-[25px]
[&_button]:text-[0.875rem] [&_button]:font-semibold [&_button]:text-[#647087] [&_button]:py-[9px]
[&_button]:px-5 [&_button]:[transition:all_0.2s] max-[721px]:[&_button]:text-[0.8125rem]
max-[721px]:[&_button]:py-2 max-[721px]:[&_button]:px-[15px] max-[721px]:[&_button]:whitespace-nowrap
[&_button.active]:bg-navy [&_button.active]:bg-none [&_button.active]:border-gold-line
[&_button.active]:text-gold-light [&_button.active]:shadow-[0_3px_10px_#10283a20]
[&_button:hover]:border-gold-line`,
  activityProfile: `flex items-center gap-[13px] mt-1 mx-[5px] mb-7 [&_strong]:text-[14px] [&_strong]:font-[650]
[&_p]:text-[12px] [&_p]:text-[#8b97aa] [&_p]:mt-[3px] [&_p]:leading-[1.6]`,
  activityTile: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer text-inherit
border-0 disabled:opacity-[0.65] disabled:cursor-wait focus-visible:[outline:3px_solid_#51a6ff]
focus-visible:[outline-offset:4px] flex relative flex-col items-start p-4 rounded-[5px] bg-[#fff5e4]
bg-none min-w-[145px] gap-2.5 text-left [&_>_strong]:text-[26px] [&_>_strong]:font-medium
[&_>_strong]:text-[#0c2b50] [&_>_span]:text-[12px] [&_>_span]:text-[#8b7656] [&_>_svg]:absolute
[&_>_svg]:top-4.5 [&_>_svg]:right-[15px] [&_>_svg]:text-[#d7a951]`,
  activityHelp: `border-t border-solid border-t-[#edf0f4] mt-[25px] pt-[25px] [&_>_svg]:text-[#3e9cdd]
[&_h3]:text-[17px] [&_h3]:mt-[13px] [&_h3]:tracking-[-0.3px] [&_p]:text-[13px] [&_p]:text-[#8996a8]
[&_p]:mt-3 [&_p]:mx-0 [&_p]:mb-4.5 [&_p]:leading-[1.8] [&_.button]:w-full [&_.button]:text-[13px]`,
  accountButton: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer
disabled:opacity-[0.65] disabled:cursor-wait focus-visible:[outline:3px_solid_#51a6ff]
focus-visible:[outline-offset:4px] inline-flex items-center justify-center gap-2.5 bg-transparent
bg-[linear-gradient(150deg,_#087df4,_#0056cf_70%,_#00469d)] border border-solid border-transparent
rounded-[9px] text-white font-bold shadow-[0_5px_13px_#075dcb18]
[transition:transform_0.2s,_box-shadow_0.2s] hover:[transform:translateY(-2px)]
hover:shadow-[0_6px_18px_#075dcb35] py-[11px] px-4.5 min-h-[42px] text-[13px]`,
  sidebarPost: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer border-0
bg-transparent bg-none disabled:opacity-[0.65] disabled:cursor-wait
focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px] mt-6 pt-[17px] px-0 pb-0
border-t border-solid border-t-[#edf0f4] w-full text-left text-[12px] text-[#8a98ac] leading-[1.8]
[&_strong]:block [&_strong]:text-[#077aca] [&_strong]:text-[13px] [&_strong]:mt-[3px]`,
};
