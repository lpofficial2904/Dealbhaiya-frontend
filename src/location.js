import { lookupCurrentLocality } from "./locality.js";

const abortError = () =>
  new DOMException("Location request cancelled.", "AbortError");

export function getDevicePosition({
  geolocation = globalThis.navigator?.geolocation,
  signal,
} = {}) {
  return new Promise((resolve, reject) => {
    if (!geolocation) {
      reject(
        new Error(
          "Location is not supported by this browser. Please enter your locality.",
        ),
      );
      return;
    }
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      signal?.removeEventListener("abort", abort);
      callback(value);
    };
    const abort = () => finish(reject, abortError());
    signal?.addEventListener("abort", abort, { once: true });
    geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        if (
          !Number.isFinite(latitude) ||
          !Number.isFinite(longitude) ||
          Math.abs(latitude) > 90 ||
          Math.abs(longitude) > 180
        ) {
          finish(
            reject,
            new Error(
              "The device returned an invalid location. Please try again.",
            ),
          );
          return;
        }
        finish(resolve, {
          latitude,
          longitude,
          accuracy:
            Number.isFinite(accuracy) && accuracy >= 0 ? accuracy : null,
        });
      },
      (error) => {
        const messages = {
          1: "Location permission denied. Allow location access in your browser settings and try again, or enter your locality.",
          2: "Your device location is unavailable. Turn on Location/GPS and try again.",
          3: "Location detection timed out. Turn on Location/GPS and try again.",
        };
        finish(
          reject,
          new Error(
            messages[error.code] ||
              "Could not detect your location. Please enter your locality.",
          ),
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  });
}

export async function getCurrentLocation(options = {}) {
  const position = await getDevicePosition(options);
  try {
    const place = await lookupCurrentLocality(position, options);
    if (options.signal?.aborted) throw abortError();
    return { ...position, place };
  } catch {
    if (options.signal?.aborted) throw abortError();
    // A failed name lookup must not replace GPS with an IP-based city or block nearby results.
    return { ...position, place: null };
  }
}
