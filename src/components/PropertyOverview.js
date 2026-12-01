"use client";

import { useCallback, useState } from "react";
import { areaLabel } from "../propertyArea";
import Icon from "./Icon";
import { getPropertyPhotos, PropertyPhotoDialog } from "./PropertyGallery";
import SiteLink from "./SiteLink";
import useWebsite from "../hooks/useWebsite";

const card = "min-w-0 rounded-2xl border border-line bg-white p-5 sm:p-6";
const heading =
  "mb-4 flex items-center gap-2.5 font-display text-base font-bold text-navy";
const iconClass = "rounded-lg bg-ivory p-1.5 text-gold";
const muted = "text-xs leading-relaxed text-slate-500";

function dateLabel(value, monthOnly = false) {
  if (!value) return "Not provided";
  const date = new Date(monthOnly ? `${value}-01T00:00:00Z` : value);
  return Number.isNaN(date.getTime())
    ? "Not provided"
    : date.toLocaleDateString("en-IN", {
        ...(monthOnly ? {} : { day: "numeric" }),
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      });
}

export default function PropertyOverview({ property }) {
  const [photo, setPhoto] = useState(null);
  const close = useCallback(() => setPhoto(null), []);
  const { site } = useWebsite();
  const content = property.pageContent || {};
  const pageSettings = site.propertyPage || {};
  const show = (key) =>
    pageSettings.visibility?.[key] !== false &&
    content.visibility?.[key] !== false;
  const titles = pageSettings.titles || {};
  const profile = content.developer || {};
  const project = property.projectDetails || {};
  const photos = getPropertyPhotos(property);
  const developer = profile.name || project.developer;
  const location = [property.locality, property.city, property.state]
    .filter(Boolean)
    .join(", ");
  const highlights = content.highlights?.length
    ? content.highlights
    : [
        location && `Located in ${location}`,
        property.bhk > 0 && `${property.bhk} BHK ${property.type || "home"}`,
        property.area > 0 && `${areaLabel(property)} listed area`,
        property.furnishing && `${property.furnishing} property`,
        property.status,
        project.reraNumber &&
          `RERA registration provided: ${project.reraNumber}`,
      ]
        .filter(Boolean)
        .slice(0, 5);
  const facts = [
    ["Property Type", property.type],
    ["Listing Type", property.purpose === "rent" ? "For Rent" : "For Sale"],
    ["RERA Number (as listed)", project.reraNumber],
    ["Approval status", content.approvalStatus || "Not independently verified"],
    ...(content.approvedBy ? [["Approved By", content.approvedBy]] : []),
    ["Developer / Builder", developer],
    ["City", property.city],
    ["State", property.state],
    ["Property Status", property.status],
    ...(content.additionalDetails || []).map(({ label, value }) => [
      label,
      value,
    ]),
  ];
  const milestones = content.milestones?.length
    ? content.milestones.map(({ label, value }) => [label, value])
    : [
        ["Property Listed", dateLabel(property.createdAt)],
        ["Listing Status", property.sample ? "Sample listing" : "Published"],
        [
          "RERA Registration",
          project.reraNumber ? "Number provided" : "Not provided",
        ],
        [
          "Possession",
          project.possession
            ? dateLabel(project.possession, true)
            : property.status || "Not provided",
        ],
      ];
  return (
    <div id="overview" className="scroll-mt-28 space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        {show("about") && (
          <section className={card}>
            <h2 className={heading}>{titles.about || "About Property"}</h2>
            <p className="text-sm leading-7 whitespace-pre-line text-slate-600">
              {property.description ||
                "A description has not been provided for this listing."}
            </p>
            <div className="mt-4 flex items-center gap-2 border-t border-line pt-4 text-xs text-slate-500">
              <Icon name="shield" size={17} className="text-gold" />
              {property.sample
                ? "Sample listing"
                : "Advertiser-provided information"}
            </div>
          </section>
        )}
        {show("highlights") && (
          <section className={card}>
            <h2 className={heading}>
              <Icon name="star" size={30} className={iconClass} />
              {titles.highlights || "Key Highlights"}
            </h2>
            <ul className="space-y-3">
              {highlights.map((text) => (
                <li
                  key={text}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600"
                >
                  <Icon name="check" size={16} className="mt-0.5 text-gold" />
                  {text}
                </li>
              ))}
            </ul>
            {!highlights.length && (
              <p className={muted}>
                Property highlights have not been provided.
              </p>
            )}
          </section>
        )}
      </div>
      {show("additionalDetails") && (
        <section className={card}>
          <h2 className={`${heading} border-b border-line pb-3`}>
            <Icon name="building" size={30} className={iconClass} />
            {titles.additionalDetails || "Additional Details"}
          </h2>
          <dl className="grid grid-cols-2 gap-x-5 gap-y-5 sm:grid-cols-4">
            {facts.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-[11px] text-slate-500">{label}</dt>
                <dd className="mt-1 text-xs font-semibold break-words text-navy">
                  {value || "Not provided"}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        {show("gallery") && (
          <PropertyPhotoPreview
            photos={photos}
            title={titles.gallery}
            propertyTitle={property.title}
            onSelect={setPhoto}
          />
        )}
        {show("milestones") && (
          <section className={card}>
            <h2 className={`${heading} border-b border-line pb-3`}>
              <Icon name="calendar" size={30} className={iconClass} />
              {titles.milestones || "Property Milestones"}
            </h2>
            <dl className="space-y-4">
              {milestones.map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-start justify-between gap-4 text-xs"
                >
                  <dt className="flex items-center gap-2 text-navy">
                    <span className="size-2 shrink-0 rounded-full bg-gold-line ring-4 ring-ivory" />
                    {label}
                  </dt>
                  <dd className="text-right text-slate-500">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
      {show("developer") && (
        <DeveloperDetails property={property} title={titles.developer} />
      )}
      {photo !== null && photos[photo] && (
        <PropertyPhotoDialog
          photos={photos}
          index={photo}
          title={property.title}
          onSelect={setPhoto}
          onClose={close}
        />
      )}
    </div>
  );
}

function PropertyPhotoPreview({ photos, title, propertyTitle, onSelect }) {
  return (
    <section className={card}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <h2 className={`${heading} mb-0`}>
          <Icon name="photos" size={30} className={iconClass} />
          {title || "Property Gallery"}{" "}
          <span className="rounded-full bg-ivory px-2 py-1 text-[10px] font-normal">
            {photos.length} Photos
          </span>
        </h2>
        {!!photos.length && (
          <button
            type="button"
            onClick={() => onSelect(0)}
            className="min-h-9 cursor-pointer text-xs font-semibold text-gold hover:underline"
          >
            View All Photos
          </button>
        )}
      </div>
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {photos.slice(0, 3).map((src, i) => (
          <button
            type="button"
            key={src}
            onClick={() => onSelect(i)}
            aria-label={`View property photo ${i + 1}`}
            className="aspect-square cursor-zoom-in overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-gold"
          >
            <img
              src={src}
              alt={`${propertyTitle}, photo ${i + 1}`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform hover:scale-105"
            />
          </button>
        ))}
        {photos.length > 3 && (
          <button
            type="button"
            onClick={() => onSelect(3)}
            className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-gold-line/40 bg-ivory text-gold"
          >
            <Icon name="photos" size={22} />
            <strong className="text-sm">+{photos.length - 3}</strong>
            <span className="text-[10px]">More Photos</span>
          </button>
        )}
      </div>
      {!photos.length && (
        <p className={muted}>No photos have been added yet.</p>
      )}
    </section>
  );
}

function DeveloperDetails({ property, title }) {
  const profile = property.pageContent?.developer || {};
  const project = property.projectDetails || {};
  const developer = profile.name || project.developer;
  return (
    <section className={`${card} lg:max-w-[520px]`}>
      <h2 className={`${heading} border-b border-line pb-3`}>
        <Icon name="building" size={30} className={iconClass} />
        {title || "Developer Details"}
      </h2>
      {developer ? (
        <>
          <div className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-gold-line/30 bg-ivory text-xl font-bold text-gold">
              {developer.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <h3 className="text-sm font-bold text-navy">{developer}</h3>
              <p className={`${muted} mt-1`}>
                {[property.city, property.state].filter(Boolean).join(", ") ||
                  "Location not provided"}
              </p>
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-3">
            <div>
              <dt className="text-[10px] text-slate-500">
                Project RERA Number
              </dt>
              <dd className="mt-1 text-xs text-navy">
                {profile.reraNumber || project.reraNumber || "Not provided"}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] text-slate-500">
                Developer information
              </dt>
              <dd className="mt-1 text-xs text-navy">
                {profile.serviceArea || "As provided by advertiser"}
              </dd>
            </div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-gold">
            {profile.companyType && <span>{profile.companyType}</span>}
            {profile.builderId && <span>{profile.builderId}</span>}
            {profile.verified && (
              <span className="rounded-full bg-emerald-50 px-2 py-1 text-emerald-700">
                Admin verified developer
              </span>
            )}
          </div>
          <SiteLink
            href={`/properties?${new URLSearchParams({ developer: project.developer || developer })}`}
            className="mt-4 flex min-h-10 items-center justify-center gap-2 rounded-lg bg-navy px-3 text-xs font-bold text-gold-light hover:bg-[#1c3b50]"
          >
            View Builder Properties <span aria-hidden="true">→</span>
          </SiteLink>
        </>
      ) : (
        <p className={muted}>
          Developer details have not been provided for this property.
        </p>
      )}
    </section>
  );
}
