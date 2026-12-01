import { cn, money } from "../lib";
import { areaLabel } from "../propertyArea";
import Icon from "./Icon";
import SiteLink from "./SiteLink";
import { uiClasses } from "../tailwindClasses";
import useWebsite from "../hooks/useWebsite";
import ListingContactButtons from "./ListingContactButtons";

const card = `property-card group relative flex min-w-0 rounded-2xl border border-slate-200 bg-white
  shadow-[0_3px_14px_#0d294808] transition-colors hover:border-gold-line
  motion-safe:transition-[border-color,box-shadow,transform] motion-safe:hover:-translate-y-0.5
  hover:shadow-[0_12px_32px_#0d294818]`;
const media =
  "relative aspect-4/3 overflow-hidden rounded-xl bg-slate-100 md:aspect-[3/2]";
const meta = "flex min-w-0 items-center gap-1.5";
const saveButton = `absolute top-4 right-4 grid size-8 cursor-pointer place-items-center rounded-full
  border border-white/80 bg-white/95 shadow-sm hover:bg-blue-50 sm:size-9`;

export default function PropertyCard({ property, saved, onSave }) {
  const { compareIds, toggleCompare } = useWebsite();
  const isRental = property.purpose === "rent";
  const location = [property.locality, property.city]
    .filter(Boolean)
    .join(", ");
  const badge = property.badge || (isRental ? "For rent" : "For sale");

  return (
    <article className={`${card} flex-col`}>
      <SiteLink
        href={`/property/${property.id}`}
        className="flex min-w-0 flex-1 flex-col rounded-2xl p-2 focus-visible:outline-offset-[-2px]"
      >
        <div className={media}>
          <img
            src={property.image}
            alt=""
            loading="lazy"
            width="640"
            height="420"
            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
          />
          <span className="absolute top-2 left-2 max-w-[calc(100%_-_52px)] truncate rounded-full bg-[#10263d]/90 px-2.5 py-1 text-[10px] font-bold text-gold-light sm:text-xs">
            {badge}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col px-1.5 pt-3 pb-1 sm:px-2.5 sm:pt-4 sm:pb-2">
          <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
            <p className="font-display text-lg leading-tight font-extrabold tracking-tight text-gold sm:text-[1.35rem]">
              {money(property.price, isRental)}
              {isRental && (
                <span className="ml-1 text-[11px] font-semibold tracking-normal text-slate-600">
                  / month
                </span>
              )}
            </p>
            {property.sample && (
              <span className="text-[11px] font-medium text-slate-600">
                Sample listing
              </span>
            )}
          </div>

          <h3 className="line-clamp-2 font-display text-sm leading-snug font-extrabold break-words text-[#10263d] group-hover:text-gold sm:text-base">
            {property.title}
          </h3>
          <p className="mt-0.5 text-xs leading-snug font-medium text-slate-600">
            {property.bhk ? `${property.bhk} BHK ` : ""}
            {property.type}
          </p>

          {Number.isFinite(property.distanceKm) && (
            <p className="mt-2 text-[11px] font-semibold text-[#075991]">
              Approx.{" "}
              {property.distanceKm < 0.1
                ? "less than 100 m"
                : property.distanceKm.toFixed(1) + " km"}{" "}
              away
            </p>
          )}

          <div className="mt-auto pt-3">
            <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-2.5">
              <div className="flex min-w-0 flex-wrap gap-x-3 gap-y-1 text-[11px] leading-snug font-medium text-slate-600 sm:text-xs">
                <span className={meta}>
                  <Icon name="pin" size={14} className="text-[#50749a]" />
                  <span className="break-words [overflow-wrap:anywhere]">
                    {location}
                  </span>
                </span>
                <span className={`${meta} whitespace-nowrap`}>
                  <Icon name="area" size={14} className="text-[#50749a]" />
                  {areaLabel(property)}
                </span>
              </div>
              <span className="hidden size-8 shrink-0 place-items-center rounded-full bg-slate-100 text-navy transition-colors group-hover:bg-navy group-hover:text-gold-light sm:grid">
                <Icon name="chevron" size={16} className="-rotate-90" />
              </span>
            </div>
          </div>
        </div>
      </SiteLink>

      {property.listedBy && (
        <div className="mx-4 mb-3 border-t border-slate-200 pt-3">
          <div className="flex items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#faf3e5] font-bold text-[#946b2b]">
              {property.listedBy.name?.charAt(0).toUpperCase() || (
                <Icon name="user" size={16} />
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-navy">
                {property.listedBy.name || property.listedBy.role}
              </p>
              <p className="text-[11px] text-slate-500">
                {property.listedBy.role}
              </p>
            </div>
          </div>
          <ListingContactButtons
            phone={property.listedBy.phone}
            whatsapp={property.listedBy.whatsapp}
            title={property.title}
          />
        </div>
      )}

      <button
        type="button"
        onClick={() => toggleCompare(property.id)}
        aria-pressed={compareIds.includes(property.id)}
        aria-label={`Compare ${property.title}`}
        className="absolute top-[calc(1rem+2.5rem)] right-4 inline-flex min-h-8 items-center gap-1 rounded-full border border-white/80 bg-white/95 px-2 text-xs font-bold text-navy shadow-sm hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-brand"
      >
        <Icon
          name={compareIds.includes(property.id) ? "check" : "area"}
          size={13}
        />{" "}
        Compare
      </button>
      <button
        type="button"
        className={cn(
          uiClasses.buttonInteraction,
          saveButton,
          saved ? "text-brand [&_svg]:fill-current" : "text-[#173e66]",
        )}
        onClick={() => onSave(property.id)}
        aria-label={`${saved ? "Unsave" : "Save"} ${property.title}`}
        aria-pressed={Boolean(saved)}
      >
        <Icon name="heart" size={17} />
      </button>
    </article>
  );
}
