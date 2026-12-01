"use client";

import { api, cn, money } from "../lib";
import { useEffect, useState } from "react";
import { RecentlyViewed } from "./BuyerDashboard";
import PropertyMap from "./PropertyMap";
import PropertyLoanCalculator from "./PropertyLoanCalculator";
import PropertyMarketResearch from "./PropertyMarketResearch";
import PropertyBrochure from "./PropertyBrochure";
import PropertyOverview from "./PropertyOverview";
import PropertyDiligence from "./PropertyDiligence";
import useWebsite from "../hooks/useWebsite";
import { nearbyListingRecommendations } from "../nearby";
import Icon from "./Icon";
import PropertyAmenities from "./PropertyAmenities";
import PropertyCard from "./PropertyCard";
import PropertyFloorPlans from "./PropertyFloorPlans";
import PropertyGallery from "./PropertyGallery";
import PropertyHighlights from "./PropertyHighlights";
import SiteLink from "./SiteLink";
import { uiClasses } from "../tailwindClasses";
import ListingContactButtons from "./ListingContactButtons";
import PageNotFound from "./PageNotFound";
import { areaLabel } from "../propertyArea";
import AdvertiserProfile from "./AdvertiserProfile";
import PropertyMoreDetails from "./PropertyMoreDetails";
import RelatedProperties from "./RelatedProperties";

export default function PropertyDetails({ property: initialProperty }) {
  const [property, setProperty] = useState(initialProperty);
  useEffect(() => {
    let active = true;
    let pending = false;
    const refresh = async () => {
      if (document.hidden || pending) return;
      pending = true;
      try {
        const data = await api(
          `/properties/${encodeURIComponent(initialProperty.id)}`,
        );
        if (active) setProperty(data.property);
      } catch (error) {
        if (active && error.status === 404) setProperty(null);
        /* Keep the last successfully loaded property during network interruptions. */
      } finally {
        pending = false;
      }
    };
    refresh();
    const timer = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    window.addEventListener("dealbhaiya-data-updated", refresh);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("dealbhaiya-data-updated", refresh);
    };
  }, [initialProperty.id]);
  return property ? (
    <PropertyDetailsContent property={property} />
  ) : (
    <PageNotFound />
  );
}

function PropertyDetailsContent({ property }) {
  const {
    properties,
    saved,
    user,
    saveProperty,
    enquireProperty,
    notify,
    rememberProperty,
    toggleCompare,
    compareIds,
    proposeProperty,
    site,
  } = useWebsite();
  const show = (key) =>
    site.propertyPage?.visibility?.[key] !== false &&
    property.pageContent?.visibility?.[key] !== false;
  const shortlisted = saved.includes(property.id);
  const isOwnListing = Boolean(user && user.id === property.ownerId);
  const onEnquire =
    property.sample || isOwnListing
      ? undefined
      : (planName) => enquireProperty(property, planName);
  const hasAmenities =
    property.amenities?.length || property.amenityPhotos?.length;
  const location = [property.locality, property.city, property.state]
    .filter(Boolean)
    .join(", ");
  const nearby = nearbyListingRecommendations(properties, property);
  const nearbySearch = new URLSearchParams({
    location: [property.locality, property.city].filter(Boolean).join(", "),
    purpose: property.purpose,
  });
  useEffect(() => {
    rememberProperty(property.id);
  }, [property.id, rememberProperty]);
  useEffect(() => {
    if (!user?.id) return;
    api("/account/activity", {
      method: "POST",
      body: JSON.stringify({ kind: "view", propertyId: property.id }),
    }).catch(() => {});
  }, [property.id, user?.id]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify("Property link copied.");
    } catch {
      notify("Copy the property link from your browser address bar.");
    }
  }

  return (
    <div className="bg-slate-50">
      <article className="mx-auto max-w-[1510px] px-4 pt-5 pb-12 sm:px-8 sm:pt-7 lg:px-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 sm:mb-5 sm:text-sm"
        >
          <SiteLink href="/" className="hover:text-brand">
            Home
          </SiteLink>
          <span aria-hidden="true">/</span>
          <SiteLink
            href={`/properties?location=${encodeURIComponent(property.city)}`}
            className="hover:text-brand"
          >
            Properties in {property.city}
          </SiteLink>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-semibold text-navy">
            {property.title}
          </span>
        </nav>

        <div className="grid items-start gap-x-6 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(310px,31%)] xl:gap-x-8">
          <PropertyGallery key={property.id} property={property}>
            <header className="px-4 py-5 text-white sm:px-7 sm:py-6">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-sky-100">
                <span className="rounded-full bg-sky-200 px-2.5 py-1 text-[#0b2848]">
                  {property.purpose === "rent" ? "For rent" : "For sale"}
                </span>
                <span>{property.type}</span>
                {property.sample && (
                  <span className="rounded-full border border-white/30 px-2.5 py-0.5 text-slate-100">
                    Sample listing
                  </span>
                )}
              </div>
              <h1 className="font-display text-[clamp(1.7rem,4vw,2.75rem)] leading-tight font-extrabold tracking-tight [overflow-wrap:anywhere]">
                {property.title}
              </h1>
              <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-200 sm:text-base">
                <Icon name="pin" size={17} className="mt-0.5 text-sky-300" />
                {location}
              </p>
            </header>
          </PropertyGallery>
          <aside aria-label="Price and contact" className="min-w-0">
            <PropertyContact
              property={property}
              shortlisted={shortlisted}
              onSave={() => saveProperty(property.id)}
              onEnquire={onEnquire}
              isOwnListing={isOwnListing}
              onShare={copyLink}
              onVisit={() => enquireProperty(property, undefined, "visit")}
              onOffer={() => proposeProperty(property)}
              onCompare={() => toggleCompare(property.id)}
              compared={compareIds.includes(property.id)}
            />
          </aside>
        </div>

        <nav
          aria-label="On this page"
          className="my-5 flex flex-wrap gap-x-5 gap-y-2 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold text-navy sm:px-6"
        >
          <a href="#technical-summary" className={detailClasses.sectionLink}>
            Technical summary
          </a>
          {show("calculator") && (
            <a href="#loan-calculator" className={detailClasses.sectionLink}>
              Loan calculator
            </a>
          )}
          {show("marketResearch") && (
            <a href="#market-research" className={detailClasses.sectionLink}>
              Market insights
            </a>
          )}
          {show("brochure") && (
            <a href="#property-brochure" className={detailClasses.sectionLink}>
              Brochure
            </a>
          )}
          {show("floorPlans") && (
            <a href="#floor-plans" className={detailClasses.sectionLink}>
              Floor plans
            </a>
          )}
          <a href="#overview" className={detailClasses.sectionLink}>
            Overview
          </a>
          {show("about") && (
            <a
              href="#more-about-property"
              className={detailClasses.sectionLink}
            >
              More about & specifications
            </a>
          )}
          {show("facilities") && (
            <a
              href="#location-advantages"
              className={detailClasses.sectionLink}
            >
              Nearby places
            </a>
          )}
          {show("facilities") && (
            <a href="#top-facilities" className={detailClasses.sectionLink}>
              Facilities
            </a>
          )}
          {show("facilities") && !!hasAmenities && (
            <a href="#amenities" className={detailClasses.sectionLink}>
              Amenities
            </a>
          )}
        </nav>

        <PropertyTechnicalSummary property={property} location={location} />
        {show("about") && (
          <PropertyMoreDetails
            key={`more-details-${property.id}`}
            property={property}
          />
        )}

        {show("brochure") && (
          <PropertyBrochure
            key={`brochure-${property.id}`}
            property={property}
          />
        )}

        <div className="mt-5 grid items-start gap-x-6 gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(310px,31%)] xl:gap-x-8">
          {show("floorPlans") && (
            <PropertyFloorPlans
              key={property.id}
              property={property}
              onEnquire={onEnquire}
            />
          )}
          <aside
            aria-label="Seller and listing highlights"
            className="grid min-w-0 gap-4"
          >
            <ListingHighlights property={property} />
          </aside>
        </div>

        <div
          key={`details-${property.id}`}
          className="mt-6 space-y-6 sm:mt-8 sm:space-y-8"
        >
          <PropertyOverview
            key={`overview-${property.id}`}
            property={property}
          />
          {show("facilities") && <PropertyHighlights property={property} />}
          {show("calculator") && (
            <PropertyLoanCalculator
              key={`loan-${property.id}`}
              property={property}
            />
          )}
          {show("notebook") && <PropertyDiligence property={property} />}
          {property.coordinates && (
            <section id="property-map">
              <h2 className={`${detailClasses.heading} mb-4`}>
                Property location
              </h2>
              <PropertyMap properties={[property]} />
            </section>
          )}
          {show("facilities") && (
            <PropertyAmenities
              amenities={property.amenities}
              photos={property.amenityPhotos}
            />
          )}
        </div>

        <AdvertiserProfile
          key={`advertiser-${property.id}-${property.advertiser?.id || "owner"}`}
          property={property}
        />
        <section className="mt-8 sm:mt-12" aria-labelledby="nearby-properties">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 id="nearby-properties" className={detailClasses.heading}>
                Nearby properties
              </h2>
              {nearby.listings.length > 0 && (
                <p className="mt-1 text-sm text-slate-600">
                  {nearby.byDistance
                    ? "Closest listings within 10 km of this property."
                    : `Other listings in ${property.locality}.`}
                </p>
              )}
            </div>
            {property.locality && (
              <SiteLink
                href={`/properties?${nearbySearch}`}
                className="text-sm font-semibold text-brand hover:underline"
              >
                Browse properties in {property.locality}
              </SiteLink>
            )}
          </div>
          {nearby.listings.length > 0 ? (
            <div className={`property-grid ${uiClasses.propertyGrid}`}>
              {nearby.listings.map((listing) => (
                <PropertyCard
                  key={listing.id}
                  property={listing}
                  saved={saved.includes(listing.id)}
                  onSave={saveProperty}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-line bg-white px-4 py-3 text-sm text-slate-600">
              No other listings near this property yet.
            </p>
          )}
        </section>
        {show("marketResearch") && (
          <PropertyMarketResearch
            key={`market-${property.id}`}
            property={property}
          />
        )}
        <RecentlyViewed excludeId={property.id} />
        <RelatedProperties listing={property} />
      </article>
    </div>
  );
}

function PropertyTechnicalSummary({ property, location }) {
  const { developer, possession, reraNumber, units } =
    property.projectDetails || {};
  const area = property.area > 0 ? areaLabel(property) : "";
  const possessionDate = possession
    ? new Date(`${possession}-01T00:00:00Z`)
    : null;
  const possessionLabel =
    possessionDate && !Number.isNaN(possessionDate.getTime())
      ? possessionDate.toLocaleDateString("en-IN", {
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        })
      : "";
  const facts = [
    ["building", "Listing name", property.title],
    ["pin", "Location", location],
    ["home", "Property type", property.type],
    ["key", "Status", property.status],
    ["area", "Area", area],
    ["bed", "Configuration", property.bhk > 0 ? `${property.bhk} BHK` : ""],
    ["home", "Furnishing", property.furnishing],
    [
      "key",
      "Bathrooms",
      property.bathrooms != null ? String(property.bathrooms) : "",
    ],
    [
      "area",
      "Balconies",
      property.balconies != null ? String(property.balconies) : "",
    ],
    [
      "road",
      "Parking spaces",
      property.parking != null ? String(property.parking) : "",
    ],
    ["tag", "Transaction", property.transactionType],
    ["people", "Developer / builder", developer],
    ["calendar", "Possession", possessionLabel],
    ["shield", "RERA registration (as listed)", reraNumber],
    [
      "building",
      property.type === "Plot" ? "Total plots" : "Total units",
      units > 0 ? units.toLocaleString("en-IN") : "",
    ],
  ];

  return (
    <section
      id="technical-summary"
      aria-labelledby="technical-summary-title"
      className="rounded-2xl border border-line bg-white shadow-sm"
    >
      <div className="flex items-center gap-3 rounded-t-2xl border-b border-line bg-[#edf4fc] p-4 sm:px-6">
        <Icon name="building" size={21} className="text-brand" />
        <h2 id="technical-summary-title" className={detailClasses.heading}>
          Property details & technical summary
        </h2>
      </div>
      <dl className="grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-4 sm:p-6">
        {facts
          .filter(([, , value]) => value)
          .map(([icon, label, value]) => (
            <PropertyFact key={label} icon={icon} label={label} value={value} />
          ))}
      </dl>
    </section>
  );
}

function ListingHighlights({ property }) {
  const facilities =
    property.topFacilities?.length || property.amenities?.length || 0;
  const plans = property.floorPlans?.length || 0;
  const landmarks = property.locationAdvantages?.length || 0;
  if (!facilities && !plans && !landmarks && !property.locality) return null;

  return (
    <section
      className="rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5"
      aria-labelledby="listing-highlights"
    >
      <h2 id="listing-highlights" className="font-display font-bold text-navy">
        Listing highlights
      </h2>
      <ul className="mt-3 grid gap-2 min-[420px]:grid-cols-2">
        {property.locality && (
          <HighlightLink
            href="#location-advantages"
            icon="pin"
            label={property.locality}
          />
        )}
        {!!plans && (
          <HighlightLink
            href="#floor-plans"
            icon="area"
            label={`${plans} ${plans === 1 ? "floor plan" : "floor plans"}`}
          />
        )}
        {!!landmarks && (
          <HighlightLink
            href="#location-advantages"
            icon="pin"
            label={`${landmarks} nearby ${landmarks === 1 ? "place" : "places"}`}
          />
        )}
        {!!facilities && (
          <HighlightLink
            href="#top-facilities"
            icon="building"
            label={`${facilities} ${facilities === 1 ? "facility" : "facilities"}`}
          />
        )}
      </ul>
    </section>
  );
}

function HighlightLink({ href, icon, label }) {
  return (
    <li className="min-w-0">
      <a
        href={href}
        className="flex h-full items-center gap-2 rounded-lg border border-line bg-slate-50 px-2.5 py-2.5 text-sm font-semibold text-navy hover:bg-blue-50 hover:text-brand focus-visible:outline-2 focus-visible:outline-brand"
      >
        <Icon name={icon} size={17} className="text-brand" />
        <span className="[overflow-wrap:anywhere]">{label}</span>
      </a>
    </li>
  );
}

function PropertyContact({
  property,
  shortlisted,
  isOwnListing,
  onSave,
  onEnquire,
  onShare,
  onVisit,
  onOffer,
  onCompare,
  compared,
}) {
  const isRental = property.purpose === "rent";
  const role = property.listedBy?.role || property.postedBy || "Owner";

  return (
    <section
      className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm"
      aria-label="Listing details"
    >
      <div className="border-b border-gold-line/40 bg-navy px-5 py-5 text-gold-light sm:px-6 sm:py-6">
        <p className="text-xs font-bold tracking-wide text-gold-light uppercase">
          {isRental ? "Monthly rent" : "Asking price"}
        </p>
        <p className="mt-1 font-display text-3xl leading-tight font-extrabold">
          {money(property.price, isRental)}
          {isRental && (
            <span className="ml-1 text-sm font-medium text-gold-light">
              / month
            </span>
          )}
        </p>
      </div>
      <div className="space-y-4 p-4 sm:p-6">
        {(!property.sample || property.listedBy) && (
          <ListingContactProfile
            contact={property.listedBy || { role }}
            onEnquire={undefined}
            title={property.title}
          />
        )}
        <div className="flex items-center gap-3 rounded-xl border border-line px-3 py-3.5 text-navy">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-brand">
            <Icon name="key" size={19} />
          </span>
          <div>
            <p className="text-xs font-medium text-slate-600">
              Property status
            </p>
            <p className="font-display font-extrabold">{property.status}</p>
          </div>
        </div>
        {property.sample ? (
          <p className="rounded-lg border border-dashed border-line p-3 text-sm text-slate-600">
            This sample listing is for browsing. Enquiries are available on
            active listings.
          </p>
        ) : isOwnListing ? (
          <SiteLink
            href="/account"
            className={cn(uiClasses.outlineButtonSmall, "w-full")}
          >
            <Icon name="building" size={17} /> Manage my listing
          </SiteLink>
        ) : (
          <button
            type="button"
            className={cn(uiClasses.primaryButton, "w-full")}
            onClick={() => onEnquire()}
          >
            <Icon name="mail" size={18} /> Contact {role.toLowerCase()}
          </button>
        )}
        {!property.sample && !isOwnListing && (
          <button
            type="button"
            onClick={onVisit}
            className={cn(uiClasses.outlineButtonSmall, "w-full")}
          >
            <Icon name="calendar" size={17} /> Request site visit
          </button>
        )}
        {!property.sample && !isOwnListing && (
          <button
            type="button"
            onClick={onOffer}
            className={cn(uiClasses.outlineButtonSmall, "w-full")}
          >
            <Icon name="tag" size={17} /> Make a proposal
          </button>
        )}
        <button
          type="button"
          onClick={onCompare}
          aria-pressed={compared}
          className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-line text-sm font-semibold text-brand hover:bg-blue-50"
        >
          <Icon name={compared ? "check" : "area"} size={17} />
          {compared ? "Added to comparison" : "Add to comparison"}
        </button>
        <div className="grid grid-cols-2 gap-2 border-t border-line pt-3">
          <button
            type="button"
            className={detailClasses.action}
            aria-pressed={shortlisted}
            onClick={onSave}
          >
            <Icon
              name="heart"
              size={17}
              className={shortlisted ? "fill-brand text-brand" : ""}
            />{" "}
            {shortlisted ? "Saved" : "Save"}
          </button>
          <button
            type="button"
            className={detailClasses.action}
            onClick={onShare}
          >
            <Icon name="link" size={17} /> Copy link
          </button>
        </div>
      </div>
    </section>
  );
}

function ListingContactProfile({
  contact: { name, role, phone, whatsapp, email },
  onEnquire,
  title,
}) {
  return (
    <section
      aria-labelledby="listed-by"
      className="rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-50 font-display font-bold text-brand">
          {name ? name.charAt(0).toUpperCase() : <Icon name="user" size={19} />}
        </span>
        <div className="min-w-0">
          <h2 id="listed-by" className="text-xs font-semibold text-slate-600">
            Listed by
          </h2>
          <p className="font-bold break-words text-navy">{name || role}</p>
          {name && <p className="text-sm text-slate-600">{role}</p>}
        </div>
      </div>
      {(phone || whatsapp || email || onEnquire) && (
        <div className="mt-3 grid gap-1 border-t border-line pt-2">
          <ListingContactButtons
            phone={phone}
            whatsapp={whatsapp}
            title={title}
          />
          {whatsapp && whatsapp !== phone && (
            <p className="text-xs text-slate-600">WhatsApp: {whatsapp}</p>
          )}
          {phone && (
            <a
              href={`tel:${phone.replace(/[^+\d]/g, "")}`}
              className={detailClasses.contactLink}
            >
              <Icon name="phone" size={16} className="shrink-0" />
              {phone}
            </a>
          )}
          {email && (
            <a
              href={`mailto:${encodeURIComponent(email).replace("%40", "@")}`}
              className={detailClasses.contactLink}
            >
              <Icon name="mail" size={16} className="shrink-0" />
              <span className="[overflow-wrap:anywhere]">{email}</span>
            </a>
          )}
          {onEnquire && (
            <button
              type="button"
              onClick={() => onEnquire()}
              className={detailClasses.contactLink}
            >
              <Icon name="support" size={16} /> Send enquiry
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function PropertyFact({ icon, label, value }) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-slate-50 p-2.5 sm:flex sm:items-center sm:gap-3 sm:p-3">
      <span className="mb-1 grid size-8 shrink-0 place-items-center rounded-lg bg-white text-brand sm:mb-0 sm:size-9">
        <Icon name={icon} size={18} />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-slate-600">{label}</dt>
        <dd className="text-sm font-bold text-navy [overflow-wrap:anywhere]">
          {value}
        </dd>
      </div>
    </div>
  );
}

const detailClasses = {
  heading:
    "premium-heading font-display text-xl font-extrabold tracking-tight text-navy sm:text-2xl",
  sectionLink:
    "rounded-sm hover:text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
  action:
    "flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-line px-2 text-sm font-semibold text-navy hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-brand",
  contactLink:
    "flex min-h-9 items-center gap-2 rounded-sm text-sm font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-brand",
};
