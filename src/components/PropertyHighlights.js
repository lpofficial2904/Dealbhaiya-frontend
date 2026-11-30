import { useCallback, useState } from "react";
import useWebsite from "../hooks/useWebsite";
import { uiClasses } from "../tailwindClasses";
import Icon from "./Icon";
import Modal from "./Modal";

const nearbyPreviewCount = 3;
const facilityPreviewCount = 10;
const distanceFormat = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

export default function PropertyHighlights({ property }) {
  const { site } = useWebsite();
  const { facilities: facilityCatalog, locationCategories } = site.catalogs;
  const [view, setView] = useState(null);
  const closeView = useCallback(() => setView(null), []);
  const facilities = property.topFacilities?.length
    ? property.topFacilities
    : property.amenities || [];
  const nearbyPlaces = property.locationAdvantages || [];

  return (
    <div className="space-y-5">
      <section id="location-advantages" className={classes.section}>
        <SectionHeading icon="pin" title="Location Advantages" />
        <div className={classes.locationGrid}>
          <PropertyMap property={property} />
          <div className="min-w-0 rounded-xl border border-line bg-slate-50 p-3 sm:p-4">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-1">
              <h3 className="font-display font-bold text-navy">
                Nearby places
              </h3>
              {nearbyPlaces.length > nearbyPreviewCount && (
                <button
                  type="button"
                  className={uiClasses.textButton}
                  onClick={() => setView("nearby")}
                >
                  View all ({nearbyPlaces.length})
                </button>
              )}
            </div>
            {nearbyPlaces.length > 0 ? (
              <>
                <NearbyPlaces
                  places={nearbyPlaces.slice(0, nearbyPreviewCount)}
                  categories={locationCategories}
                />
                <p className="mt-3 text-xs text-slate-600">
                  Approximate distances provided by the listing contact.
                </p>
              </>
            ) : (
              <p className="rounded-lg bg-white p-3 text-sm text-slate-600">
                No nearby places have been added to this listing.
              </p>
            )}
          </div>
          <LocationSummary property={property} places={nearbyPlaces} />
        </div>
      </section>

      <section id="top-facilities" className={classes.section}>
        <SectionHeading icon="building" title="Top Facilities">
          {facilities.length > facilityPreviewCount && (
            <button
              type="button"
              className={uiClasses.textButton}
              onClick={() => setView("facilities")}
            >
              View all ({facilities.length})
            </button>
          )}
        </SectionHeading>
        {facilities.length > 0 ? (
          <FacilityTiles
            facilities={facilities.slice(0, facilityPreviewCount)}
            catalog={facilityCatalog}
            compact
          />
        ) : (
          <p className="text-sm text-slate-600">
            No facilities have been added to this listing.
          </p>
        )}
      </section>

      {view && (
        <Modal
          title={view === "facilities" ? "Top Facilities" : "Nearby places"}
          wide={view === "facilities"}
          onClose={closeView}
        >
          {view === "facilities" ? (
            <FacilityTiles facilities={facilities} catalog={facilityCatalog} />
          ) : (
            <NearbyPlaces
              places={nearbyPlaces}
              categories={locationCategories}
            />
          )}
        </Modal>
      )}
    </div>
  );
}

function SectionHeading({ icon, title, children }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-5">
      <h2 className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-navy sm:text-2xl">
        <Icon name={icon} className="text-brand" size={21} />
        {title}
      </h2>
      {children}
    </div>
  );
}

function LocationSummary({ property, places }) {
  const nearest = places.reduce((closest, place) => {
    if (!Number.isFinite(place.distanceKm)) return closest;
    return !closest || place.distanceKm < closest.distanceKm ? place : closest;
  }, null);

  return (
    <aside className="min-w-0 rounded-xl border border-blue-100 bg-blue-50 p-4 sm:col-span-2 xl:col-span-1">
      <div className="flex items-center gap-2 border-b border-blue-100 pb-3 text-navy">
        <Icon name="pin" size={18} className="text-brand" />
        <h3 className="font-display text-sm font-bold">Area at a glance</h3>
      </div>
      <dl className="mt-3 grid gap-x-5 gap-y-4 sm:grid-cols-3 xl:grid-cols-1">
        <div>
          <dt className="text-xs text-slate-600">City</dt>
          <dd className="mt-1 text-sm font-semibold text-navy [overflow-wrap:anywhere]">
            {property.city || property.locality || "Not listed"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-600">Nearby places listed</dt>
          <dd className="mt-1 text-lg leading-tight font-bold text-navy">
            {places.length}
          </dd>
        </div>
        {nearest && (
          <div>
            <dt className="text-xs text-slate-600">Closest listed place</dt>
            <dd className="mt-1 text-sm text-navy [overflow-wrap:anywhere]">
              <span className="block font-semibold">{nearest.name}</span>
              <span className="mt-1 inline-block rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-blue-800">
                {distanceFormat.format(nearest.distanceKm)} km
              </span>
            </dd>
          </div>
        )}
      </dl>
    </aside>
  );
}

function PropertyMap({ property }) {
  const location = [property.locality, property.city, property.state]
    .filter(Boolean)
    .join(", ");
  const { latitude, longitude } = property.coordinates || {};
  const hasPin =
    Number.isFinite(latitude) &&
    Math.abs(latitude) <= 90 &&
    Number.isFinite(longitude) &&
    Math.abs(longitude) <= 180;
  const query = hasPin ? `${latitude},${longitude}` : `${location}, India`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

  let mapSrc;
  if (hasPin && Math.abs(latitude) < 85) {
    const radius = 0.012;
    const bounds = [
      Math.max(-180, longitude - radius),
      Math.max(-85, latitude - radius),
      Math.min(180, longitude + radius),
      Math.min(85, latitude + radius),
    ];
    const params = new URLSearchParams({
      bbox: bounds.join(","),
      layer: "mapnik",
      marker: query,
    });
    mapSrc = `https://www.openstreetmap.org/export/embed.html?${params}`;
  }

  return (
    <figure className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-white">
      {mapSrc ? (
        <iframe
          src={mapSrc}
          title={`Map of ${property.title}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-56 w-full flex-1 border-0 sm:min-h-64 xl:min-h-72"
        />
      ) : (
        <div className="grid min-h-28 flex-1 place-items-center bg-linear-to-br from-blue-50 to-slate-100 text-brand">
          <Icon name="pin" size={34} aria-hidden="true" />
        </div>
      )}
      <figcaption className={classes.mapCaption}>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-brand">
            {hasPin ? "Property location" : "Locality"}
          </p>
          <p className="mt-0.5 text-sm font-bold text-navy [overflow-wrap:anywhere]">
            {location}
          </p>
          {!hasPin && (
            <p className="mt-2 text-xs text-slate-600">
              The listing does not include an exact map pin.
            </p>
          )}
        </div>
        <a
          href={mapLink}
          target="_blank"
          rel="noopener noreferrer"
          className={classes.mapLink}
        >
          <Icon name="pin" size={15} />
          {hasPin ? "Open in Google Maps" : "View locality on Google Maps"}
        </a>
      </figcaption>
    </figure>
  );
}

function NearbyPlaces({ places, categories }) {
  return (
    <ul className="space-y-2">
      {places.map((place, index) => (
        <li
          key={`${place.category}-${place.name}-${index}`}
          className={classes.nearbyPlace}
        >
          <span className={classes.placeIcon}>
            <Icon
              size={18}
              name={
                categories.find((category) => category.name === place.category)
                  ?.icon || "pin"
              }
            />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-navy [overflow-wrap:anywhere]">
              {place.name}
            </p>
            <p className="text-xs text-slate-600">{place.category}</p>
          </div>
          <span className="shrink-0 text-xs font-semibold whitespace-nowrap text-blue-800">
            {distanceFormat.format(place.distanceKm)} km
          </span>
        </li>
      ))}
    </ul>
  );
}

function FacilityTiles({ facilities, catalog, compact = false }) {
  return (
    <ul className={compact ? classes.facilityGrid : classes.modalGrid}>
      {facilities.map((facility) => (
        <li key={facility} className={classes.facilityTile}>
          <span className="grid size-9 place-items-center rounded-lg bg-blue-100 text-brand">
            <Icon
              size={20}
              name={
                catalog.find(
                  (item) => item.name.toLowerCase() === facility.toLowerCase(),
                )?.icon || "check"
              }
            />
          </span>
          <span className="text-center text-xs font-semibold text-navy [overflow-wrap:anywhere]">
            {facility}
          </span>
        </li>
      ))}
    </ul>
  );
}

const classes = {
  section: "rounded-2xl border border-line bg-white p-4 sm:p-6",
  locationGrid:
    "grid min-w-0 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1.05fr)_minmax(0,0.65fr)]",
  mapCaption:
    "flex flex-wrap items-center justify-between gap-2 border-t border-line p-3",
  mapLink:
    "inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-2 text-xs font-semibold text-blue-800 ring-1 ring-line hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
  nearbyPlace:
    "flex min-w-0 items-center gap-2.5 rounded-lg border border-line bg-white px-2.5 py-2.5",
  placeIcon:
    "grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-brand",
  facilityGrid:
    "grid grid-cols-2 gap-2 min-[380px]:grid-cols-3 sm:grid-cols-5 xl:grid-cols-10",
  modalGrid: "grid grid-cols-2 gap-2 min-[480px]:grid-cols-3 sm:grid-cols-4",
  facilityTile:
    "flex min-h-20 min-w-0 flex-col items-center justify-start gap-2 rounded-lg border border-blue-100 bg-linear-to-b from-blue-50 to-white px-1.5 py-2.5",
};
