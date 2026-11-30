import { test } from "node:test";
import assert from "node:assert/strict";
import { createSpeechSearch } from "../src/speechSearch.js";
import { filterProperties } from "../src/search.js";
test("speech search sets Hindi or English, captures transcript, reports errors and cleans up", () => {
  let instance;
  const states = [],
    texts = [],
    errors = [];
  class FakeRecognition {
    constructor() {
      instance = this;
    }
    start() {
      this.onstart();
    }
    stop() {
      this.onend();
    }
    abort() {
      this.aborted = true;
    }
  }
  const speech = createSpeechSearch(FakeRecognition, {
    language: "hi-IN",
    onStatus: (s) => states.push(s),
    onText: (t) => texts.push(t),
    onError: (e) => errors.push(e),
  });
  speech.start();
  assert.equal(instance.lang, "hi-IN");
  instance.onresult({ results: [[{ transcript: "जयपुर में तीन बीएचके" }]] });
  assert.deepEqual(texts, ["जयपुर में तीन बीएचके"]);
  instance.onerror({ error: "not-allowed" });
  assert.match(errors[0], /denied/);
  speech.stop();
  speech.dispose();
  assert.equal(instance.onresult, null);
  assert.equal(instance.aborted, true);
  assert.ok(states.includes("listening"));
  assert.throws(() => createSpeechSearch(null, {}), /not supported/);
});
test("school and hospital proximity requires both saved distances in browser results", () => {
  const homes = [
    {
      id: "both",
      locationAdvantages: [
        { category: "School", distanceKm: 1 },
        { category: "Hospital", distanceKm: 2 },
      ],
    },
    {
      id: "missing",
      locationAdvantages: [{ category: "School", distanceKm: 1 }],
    },
    {
      id: "far",
      locationAdvantages: [
        { category: "School", distanceKm: 1 },
        { category: "Hospital", distanceKm: 7 },
      ],
    },
  ];
  assert.deepEqual(
    filterProperties(homes, {
      nearPlaces: "School,Hospital",
      placeRadius: "3",
    }).map((p) => p.id),
    ["both"],
  );
});
