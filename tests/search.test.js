import { test } from "node:test";
import assert from "node:assert/strict";
import {
  filterProperties,
  matchesSearch,
  searchSuggestions,
  residentialTypes,
  dispatchPropertySearch,
} from "../src/search.js";
import {
  readSearches,
  saveSearch,
  clearSearches,
} from "../src/searchHistory.js";
const homes = [
  {
    id: "flat",
    title: "Royal Greens",
    locality: "Mansarovar",
    city: "Jaipur",
    type: "Apartment",
    purpose: "buy",
    bhk: 2,
    price: 7000000,
    status: "Ready to move",
    postedBy: "Owner",
  },
  {
    id: "villa",
    title: "Palm Villa",
    locality: "Vaishali Nagar",
    city: "Jaipur",
    type: "Villa",
    purpose: "buy",
    bhk: 3,
    price: 15000000,
    status: "Under construction",
    postedBy: "Builder",
  },
  {
    id: "land",
    title: "Green Plots",
    locality: "Ajmer Road",
    city: "Jaipur",
    type: "Plot",
    purpose: "buy",
    bhk: 0,
    price: 4000000,
    status: "Ready to build",
    postedBy: "Dealer",
  },
  {
    id: "office",
    title: "Business Office",
    locality: "Malviya Nagar",
    city: "Jaipur",
    type: "Commercial",
    purpose: "rent",
    bhk: 0,
    price: 40000,
    status: "Ready to move",
    postedBy: "Owner",
  },
];
test("location, project name and bedroom queries use token matching", () => {
  assert.equal(matchesSearch(homes[0], "2BHK Mansarovar"), true);
  assert.equal(matchesSearch(homes[0], "royal greens"), true);
  assert.equal(matchesSearch(homes[1], "vaishali, jaipur"), true);
  assert.equal(matchesSearch(homes[0], "Noida"), false);
  assert.equal(matchesSearch(homes[0], "flats"), true);
});
test("multi-select residential filters exclude commercial listings", () => {
  assert.deepEqual(
    filterProperties(homes, { types: "Apartment,Plot" }).map((p) => p.id),
    ["flat", "land"],
  );
  assert.deepEqual(
    filterProperties(homes, {
      types: residentialTypes.map(([value]) => value).join(","),
    }).map((p) => p.id),
    ["flat", "villa", "land"],
  );
});
test("budget, bedroom, status, posted-by and text filters work together", () => {
  assert.deepEqual(
    filterProperties(homes, {
      purpose: "buy",
      types: "Apartment,Villa",
      query: "Jaipur",
      bhk: "2",
      budget: "7500000",
      status: "Ready to move",
      postedBy: "Owner",
    }).map((p) => p.id),
    ["flat"],
  );
  assert.deepEqual(
    filterProperties(homes, { postedBy: "Builder", project: "true" }).map(
      (p) => p.id,
    ),
    ["villa"],
  );
  assert.deepEqual(
    filterProperties(homes, {
      purpose: "buy",
      query: "Palm",
      budget: "5000000",
    }),
    [],
  );
});
test("suggestions include locality and actual property names", () => {
  assert.ok(
    searchSuggestions(homes, "mans").some((x) => x.label === "Mansarovar"),
  );
  assert.ok(
    searchSuggestions(homes, "palm").some((x) => x.label === "Palm Villa"),
  );
  assert.deepEqual(searchSuggestions(homes, "no matching place"), []);
});
function storage() {
  const data = new Map();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  };
}
test("recent searches persist complete filters and move repeated searches to the front", () => {
  const store = storage(),
    first = {
      url: "/properties?query=Mansarovar&types=Apartment&bhk=2",
      label: "Mansarovar 2 BHK",
    };
  saveSearch(first, store);
  saveSearch({ url: "/properties?type=Villa", label: "Villas" }, store);
  saveSearch(first, store);
  assert.equal(readSearches(store).length, 2);
  assert.equal(readSearches(store)[0].url, first.url);
  clearSearches(store);
  assert.deepEqual(readSearches(store), []);
});
test("recent searches are capped and do not read coordinate-bearing or external URLs", () => {
  const store = storage();
  for (let i = 0; i < 12; i++)
    saveSearch(
      { url: "/properties?query=Area" + i, label: "Area " + i },
      store,
    );
  assert.equal(readSearches(store).length, 8);
  store.setItem(
    "dealbhaiya-recent-searches",
    JSON.stringify([
      { url: "/properties?latitude=26&longitude=75", label: "Location" },
      { url: "https://evil.example", label: "External" },
    ]),
  );
  assert.deepEqual(readSearches(store), []);
});
test("disabled or malformed storage does not break searching", () => {
  assert.deepEqual(readSearches({ getItem: () => "{broken" }), []);
  const store = {
    getItem: () => {
      throw Error("blocked");
    },
    setItem: () => {
      throw Error("blocked");
    },
  };
  assert.doesNotThrow(() =>
    saveSearch({ url: "/properties?query=Jaipur", label: "Jaipur" }, store),
  );
});

test("suggestions respect administrator-defined property options", () => {
  const result = searchSuggestions([], "pent", [["Penthouse", "Penthouse"]]);
  assert.deepEqual(result, [{ label: "Penthouse", kind: "Property type" }]);
  assert.deepEqual(
    searchSuggestions([], "flat", [["Penthouse", "Penthouse"]]),
    [],
  );
});

test("homepage text searches render matching results inline without opening the properties route", () => {
  let result;
  const navigations = [];
  dispatchPropertySearch(
    "/",
    "/properties?purpose=buy&types=Apartment&query=Mansarovar&bhk=2",
    {
      showInline: (request) => {
        result = request;
      },
      navigate: (url) => navigations.push(url),
    },
  );
  assert.deepEqual(navigations, []);
  assert.deepEqual(
    filterProperties(homes, result.filters).map((property) => property.id),
    ["flat"],
  );
  assert.equal(result.filters.query, "Mansarovar");
  assert.equal(result.filters.bhk, "2");
});

test("current-location and recent searches stay on the homepage and preserve nearby filters", () => {
  const searches = [];
  const navigations = [];
  const actions = {
    showInline: (request) => searches.push(request),
    navigate: (url) => navigations.push(url),
  };
  dispatchPropertySearch(
    "/",
    "/properties?nearby=true&radius=25&purpose=rent&types=Apartment",
    actions,
  );
  dispatchPropertySearch(
    "/",
    "/properties?query=Vaishali+Nagar&type=Villa",
    actions,
  );
  assert.deepEqual(navigations, []);
  assert.equal(searches[0].filters.nearby, "true");
  assert.equal(searches[0].filters.radius, "25");
  assert.equal(searches[0].filters.purpose, "rent");
  assert.equal(searches[1].filters.query, "Vaishali Nagar");
  assert.deepEqual(
    filterProperties(homes, searches[1].filters).map((property) => property.id),
    ["villa"],
  );
});

test("the standalone listings route continues to apply search filters normally", () => {
  let destination;
  dispatchPropertySearch("/properties", "/properties?budget=7500000&bhk=2", {
    showInline: () =>
      assert.fail("An archive search must stay in its listings view."),
    navigate: (url) => {
      destination = url;
    },
  });
  assert.equal(destination, "/properties?budget=7500000&bhk=2");
});
