import { test } from "node:test";
import assert from "node:assert/strict";
import { getDevicePosition, getCurrentLocation } from "../src/location.js";
import { localityFromGeocode } from "../src/locality.js";

const position = {
  coords: { latitude: 26.851234, longitude: 75.761234, accuracy: 12.2 },
};
test("requests a fresh high-accuracy GPS position", async () => {
  const result = await getDevicePosition({
    geolocation: {
      getCurrentPosition(success, _failure, options) {
        assert.deepEqual(options, {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        });
        success(position);
      },
    },
  });
  assert.deepEqual(result, position.coords);
});
test("denied permission produces an actionable error", async () => {
  await assert.rejects(
    getDevicePosition({
      geolocation: {
        getCurrentPosition(_success, failure) {
          failure({ code: 1 });
        },
      },
    }),
    /permission denied/,
  );
});
test("unavailable GPS and timeout have distinct errors", async () => {
  await assert.rejects(
    getDevicePosition({
      geolocation: {
        getCurrentPosition(_success, failure) {
          failure({ code: 2 });
        },
      },
    }),
    /unavailable/,
  );
  await assert.rejects(
    getDevicePosition({
      geolocation: {
        getCurrentPosition(_success, failure) {
          failure({ code: 3 });
        },
      },
    }),
    /timed out/,
  );
});
test("cancellation ignores late device results", async () => {
  const controller = new AbortController();
  let callback;
  const request = getDevicePosition({
    signal: controller.signal,
    geolocation: {
      getCurrentPosition(success) {
        callback = success;
      },
    },
  });
  controller.abort();
  callback(position);
  await assert.rejects(request, { name: "AbortError" });
});
test("invalid GPS coordinates are rejected", async () => {
  await assert.rejects(
    getDevicePosition({
      geolocation: {
        getCurrentPosition(success) {
          success({ coords: { latitude: 100, longitude: 75, accuracy: 10 } });
        },
      },
    }),
    /invalid location/,
  );
});
test("zero-valued valid coordinates are accepted", async () => {
  const result = await getDevicePosition({
    geolocation: {
      getCurrentPosition(success) {
        success({ coords: { latitude: 0, longitude: 0, accuracy: 0 } });
      },
    },
  });
  assert.deepEqual(result, { latitude: 0, longitude: 0, accuracy: 0 });
});

const localityResponse = {
  lookupSource: "coordinates",
  city: "Jaipur",
  locality: "Mansarovar",
  principalSubdivision: "Rajasthan",
  localityInfo: {
    informative: [
      { name: "302020", description: "postal code", order: 12 },
      {
        name: "Patrakar Colony",
        description: "neighbourhood in Jaipur",
        order: 10,
      },
    ],
  },
};

test("fresh GPS coordinates resolve to the most detailed locality rather than just the city", async () => {
  let requests = 0;
  const result = await getCurrentLocation({
    geolocation: {
      getCurrentPosition(success) {
        success(position);
      },
    },
    fetch: async (url, options) => {
      requests++;
      const endpoint = new URL(url);
      assert.equal(endpoint.origin, "https://api.bigdatacloud.net");
      assert.equal(
        endpoint.searchParams.get("latitude"),
        String(position.coords.latitude),
      );
      assert.equal(
        endpoint.searchParams.get("longitude"),
        String(position.coords.longitude),
      );
      assert.equal(options.credentials, "omit");
      assert.equal(options.referrerPolicy, "no-referrer");
      return { ok: true, json: async () => localityResponse };
    },
  });
  assert.equal(requests, 1);
  assert.equal(result.latitude, position.coords.latitude);
  assert.deepEqual(result.place, {
    locality: "Patrakar Colony",
    city: "Jaipur",
    state: "Rajasthan",
    label: "Patrakar Colony, Jaipur",
  });
});

test("locality labels preserve available area names and do not duplicate city names", () => {
  assert.equal(
    localityFromGeocode({
      ...localityResponse,
      localityInfo: null,
      locality: "Narayan Vihar",
    }).label,
    "Narayan Vihar, Jaipur",
  );
  assert.equal(
    localityFromGeocode({
      ...localityResponse,
      localityInfo: null,
      locality: "Jaipur",
    }).label,
    "Jaipur",
  );
  assert.equal(
    localityFromGeocode({
      ...localityResponse,
      localityInfo: null,
      city: "Mumbai",
      locality: "Andheri West",
    }).label,
    "Andheri West, Mumbai",
  );
  assert.throws(
    () =>
      localityFromGeocode({ lookupSource: "ipGeolocation", city: "Jaipur" }),
    /could not be identified/,
  );
  assert.throws(() => localityFromGeocode({}), /could not be identified/);
});

test("lookup failures keep GPS usable without inventing an area or using an IP city", async () => {
  for (const request of [
    async () => {
      throw new Error("Offline");
    },
    async () => ({ ok: false }),
    async () => ({
      ok: true,
      json: async () => ({ lookupSource: "ipGeolocation", city: "Delhi" }),
    }),
  ]) {
    const result = await getCurrentLocation({
      geolocation: {
        getCurrentPosition(success) {
          success(position);
        },
      },
      fetch: request,
    });
    assert.deepEqual(result, { ...position.coords, place: null });
  }
});

test("cancelling while resolving the area discards a late geocoder response", async () => {
  const controller = new AbortController();
  let completeLookup, notifyStarted;
  const started = new Promise((resolve) => {
    notifyStarted = resolve;
  });
  const request = getCurrentLocation({
    signal: controller.signal,
    geolocation: {
      getCurrentPosition(success) {
        success(position);
      },
    },
    fetch: () => {
      notifyStarted();
      return new Promise((resolve) => {
        completeLookup = resolve;
      });
    },
  });
  await started;
  controller.abort();
  completeLookup({ ok: true, json: async () => localityResponse });
  await assert.rejects(request, { name: "AbortError" });
});

test("denied GPS permission never calls the reverse geocoder", async () => {
  let calls = 0;
  await assert.rejects(
    getCurrentLocation({
      geolocation: {
        getCurrentPosition(_success, failure) {
          failure({ code: 1 });
        },
      },
      fetch: async () => {
        calls++;
      },
    }),
    /permission denied/,
  );
  assert.equal(calls, 0);
});
