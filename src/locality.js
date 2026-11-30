const placeName = (value) =>
  typeof value === "string"
    ? value.trim().replace(/\s+/g, " ").slice(0, 120)
    : "";

export function localityFromGeocode(data) {
  if (
    !data ||
    data.error ||
    (data.lookupSource && data.lookupSource !== "coordinates")
  )
    throw new Error("The current area could not be identified.");

  const areas = [
    ...(Array.isArray(data.localityInfo?.administrative)
      ? data.localityInfo.administrative
      : []),
    ...(Array.isArray(data.localityInfo?.informative)
      ? data.localityInfo.informative
      : []),
  ];
  const neighbourhood = areas
    .filter(
      (area) =>
        placeName(area?.name) &&
        /neighbou?rhood|suburb|residential area|colony|quarter/i.test(
          area.description || "",
        ),
    )
    .sort((a, b) => (Number(b.order) || 0) - (Number(a.order) || 0))[0];
  const city = placeName(data.city);
  const locality =
    placeName(neighbourhood?.name) || placeName(data.locality) || city;
  if (!locality) throw new Error("The current area could not be identified.");
  const label = [locality, city]
    .filter(
      (value, index, values) =>
        value &&
        values.findIndex(
          (item) => item.toLowerCase() === value.toLowerCase(),
        ) === index,
    )
    .join(", ");
  return { locality, city, state: placeName(data.principalSubdivision), label };
}

// This endpoint must be called directly by the device using freshly permitted GPS.
// Never send saved/property coordinates here or proxy this endpoint through the API.

export async function lookupCurrentLocality(
  position,
  { signal, fetch: request = globalThis.fetch } = {},
) {
  if (signal?.aborted)
    throw new DOMException("Location request cancelled.", "AbortError");
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal?.addEventListener("abort", cancel, { once: true });
  const timer = setTimeout(cancel, 5000);
  try {
    const url = new URL(
      "https://api.bigdatacloud.net/data/reverse-geocode-client",
    );
    url.search = new URLSearchParams({
      latitude: position.latitude,
      longitude: position.longitude,
      localityLanguage: "en",
    });
    const response = await request(url.toString(), {
      signal: controller.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
    if (!response.ok)
      throw new Error("Area lookup is temporarily unavailable.");
    const place = localityFromGeocode(await response.json());
    if (controller.signal.aborted)
      throw new DOMException("Location request cancelled.", "AbortError");
    return place;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }
}
