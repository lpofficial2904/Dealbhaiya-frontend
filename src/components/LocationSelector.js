import {
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import useWebsite from "../hooks/useWebsite";
import useNearbyLocation from "../hooks/useNearbyLocation";
import { getCurrentLocation } from "../location";
import {
  getNearbyOrigin,
  nearbyLocalities,
  nearbySearchUrl,
  setNearbyOrigin,
} from "../nearby";
import Icon from "./Icon";
import Modal from "./Modal";

export default function LocationSelector({
  autoDetect = true,
  fallbackLabel = "Choose location",
} = {}) {
  const {
    site,
    properties,
    query: routeQuery,
    path,
    homeSearch,
    searchProperties,
  } = useWebsite();
  const query = path === "/" && homeSearch ? homeSearch.query : routeQuery;
  const filters = new URLSearchParams(query);
  const selected = filters.get("location") || "";
  const nearby = filters.get("nearby") === "true";
  const origin = useNearbyLocation();
  const currentArea = origin?.place?.label || "Current location";
  const radius = [5, 10, 25, 50, 100].includes(Number(filters.get("radius")))
    ? Number(filters.get("radius"))
    : 10;
  const nearbyAreas = nearbyLocalities(properties, origin, radius).slice(0, 8);
  const [open, setOpen] = useState(false);
  const [city, setCity] = useState("");
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const locationRequest = useRef(null);
  const displayedLocation = nearby
    ? currentArea
    : selected ||
      origin?.place?.label ||
      (origin
        ? "Current location"
        : locating
          ? "Detecting area..."
          : fallbackLabel);
  const cities = [
    ...new Set(
      [site.brand.city, ...properties.map((property) => property.city)].filter(
        Boolean,
      ),
    ),
  ];

  const close = useCallback(() => {
    locationRequest.current?.abort();
    locationRequest.current = null;
    setLocating(false);
    setOpen(false);
  }, []);

  function choose(value) {
    const next = new URLSearchParams(query);
    for (const key of ["query", "nearby", "radius", "location"])
      next.delete(key);
    if (value.trim()) next.set("location", value.trim());
    close();
    searchProperties("/properties" + (next.size ? "?" + next : ""));
  }

  const requestLocation = useCallback(async () => {
    if (locationRequest.current) return null;
    setError("");
    if (!window.isSecureContext) {
      setError("Use HTTPS or localhost to enable your current location.");
      return null;
    }
    const controller = new AbortController();
    locationRequest.current = controller;
    setLocating(true);
    try {
      const position = await getCurrentLocation({ signal: controller.signal });
      if (controller.signal.aborted) return null;
      setNearbyOrigin(position);
      return position;
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message);
      return null;
    } finally {
      if (locationRequest.current === controller) {
        locationRequest.current = null;
        setLocating(false);
      }
    }
  }, []);

  useEffect(() => {
    if (autoDetect && !getNearbyOrigin()) startTransition(requestLocation);
    return () => {
      locationRequest.current?.abort();
      locationRequest.current = null;
    };
  }, [autoDetect, requestLocation]);

  async function detectLocation() {
    const position = await requestLocation();
    if (!position) return;
    close();
    searchProperties(nearbySearchUrl(query));
  }

  return (
    <>
      <button
        type="button"
        className={`city-pill ${locationSelectorClasses.trigger}`}
        onClick={() => {
          setCity(selected || origin?.place?.label || "");
          setOpen(true);
        }}
        aria-label="Choose city or use current location"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-busy={locating}
      >
        <Icon name="pin" size={17} />
        <span
          className="max-w-[180px] truncate"
          title={displayedLocation}
          aria-live="polite"
        >
          {displayedLocation}
        </span>
        <Icon name="chevron" size={13} />
      </button>
      {open && (
        <Modal title="Search anywhere in India" onClose={close}>
          <p className="text-sm leading-relaxed text-slate-500">
            Find properties near your current location or search any Indian
            city.
          </p>
          {origin && (
            <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50/60 p-3">
              <p className="text-xs font-semibold text-slate-500">
                Your current area
              </p>
              <p className="mt-1 text-sm font-bold text-navy">{currentArea}</p>
              {!origin.place && (
                <p className="mt-1 text-xs text-slate-500">
                  Area name unavailable. Nearby properties still use your device
                  location.
                </p>
              )}
            </div>
          )}
          <button
            type="button"
            className={locationSelectorClasses.detect}
            onClick={detectLocation}
            disabled={locating}
            aria-busy={locating}
            aria-describedby={error ? "city-location-error" : undefined}
          >
            <Icon
              name="pin"
              size={19}
              className={
                locating ? "animate-pulse motion-reduce:animate-none" : ""
              }
            />
            <span role="status" aria-live="polite">
              {locating
                ? "Finding your area..."
                : origin
                  ? "Update current location"
                  : "Use current location"}
            </span>
          </button>
          {error && (
            <p
              id="city-location-error"
              role="alert"
              className="mt-3 rounded-lg border border-red-100 bg-red-50 p-3 text-xs leading-relaxed text-red-700"
            >
              {error}
            </p>
          )}
          {nearbyAreas.length > 0 && (
            <section className="mt-5" aria-label="Nearby areas with properties">
              <h3 className="text-sm font-bold text-slate-700">
                Nearby areas with properties
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {nearbyAreas.map((area) => (
                  <button
                    key={area.locality + area.city}
                    type="button"
                    className={locationSelectorClasses.cityOption}
                    onClick={() =>
                      choose(
                        [area.locality, area.city].filter(Boolean).join(", "),
                      )
                    }
                  >
                    {area.locality}
                  </button>
                ))}
              </div>
            </section>
          )}
          {origin && nearbyAreas.length === 0 && (
            <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
              No properties with a valid map pin were found within {radius} km.
              You can increase the search radius on the results page.
            </p>
          )}
          <form
            className="mt-5 flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              choose(city);
            }}
          >
            <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
              City or locality
              <input
                value={city}
                onChange={(event) => {
                  locationRequest.current?.abort();
                  locationRequest.current = null;
                  setLocating(false);
                  setError("");
                  setCity(event.target.value);
                }}
                placeholder="Enter an Indian city or locality"
                maxLength={80}
                list="available-property-cities"
                autoComplete="address-level2"
                className={locationSelectorClasses.input}
              />
            </label>
            <datalist id="available-property-cities">
              {cities.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            <button className={locationSelectorClasses.submit} type="submit">
              Search properties
            </button>
          </form>
          <button
            className="mt-4 cursor-pointer text-sm font-bold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            type="button"
            onClick={() => choose("")}
          >
            Explore all India
          </button>
          <h3 className="mt-5 mb-3 font-display text-sm font-bold text-slate-700">
            Our primary market
          </h3>
          <button
            className={locationSelectorClasses.nearby}
            type="button"
            onClick={() => choose(site.brand.city)}
          >
            {site.brand.city}
          </button>
        </Modal>
      )}
    </>
  );
}

// Tailwind utilities used by this component.
const locationSelectorClasses = {
  trigger: `flex cursor-pointer items-center gap-[5px] whitespace-nowrap rounded-[25px] border border-[#c7d6e9]
bg-transparent px-3 py-2 text-[13px] text-inherit focus-visible:outline-2
focus-visible:outline-offset-2 focus-visible:outline-brand max-[1201px]:hidden`,
  detect: `mt-5 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border
border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-brand transition-colors hover:bg-blue-100
focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
disabled:cursor-wait disabled:opacity-60`,
  cityOption: `cursor-pointer rounded-full border border-blue-100 bg-white px-3 py-2 text-xs font-semibold
text-brand hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2
focus-visible:outline-brand`,
  input: `min-w-0 rounded-lg border border-[#d8e2ef] bg-[#fcfdff] px-3 py-3 text-base font-normal
text-slate-800 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2
focus-visible:outline-brand sm:text-sm`,
  submit: `min-h-12 cursor-pointer rounded-lg bg-linear-to-br from-[#087df4] via-[#0056cf] to-[#00469d] px-5
py-3 text-sm font-bold text-white shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2
focus-visible:outline-offset-2 focus-visible:outline-brand`,
  nearby: `cursor-pointer rounded-lg border border-[#c7dbf6] bg-white px-5 py-3 text-sm font-bold text-brand
hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand`,
};
