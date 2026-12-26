import { describe, expect, it } from "vitest";
import type { TitleDetails } from "@/lib/tmdb/types";
import { genreHref, readSearch, readWatchlistView, searchHref, sortSaved } from "./filters";

describe("readSearch", () => {
  const defaults = { query: "", type: null, genre: null, year: null, sort: "popular", page: 1 };

  it("reads every filter", () => {
    const params = {
      q: " dune ",
      type: "tv",
      genre: "18",
      year: "2020",
      sort: "rating",
      page: "3",
    };
    expect(readSearch(params, 2026)).toEqual({
      query: "dune",
      type: "tv",
      genre: 18,
      year: 2020,
      sort: "rating",
      page: 3,
    });
  });

  it.each([
    {},
    { type: "person", genre: "abc", year: "1800", sort: "toString", page: "-2" },
    { type: "", genre: "", year: "2027", sort: "", page: "0" },
    { genre: "constructor", year: "2020.5", page: "NaN" },
  ])("ignores what is not valid in %j", (params) => {
    expect(readSearch(params, 2026)).toEqual(defaults);
  });

  it("drops a genre that the other type does not have", () => {
    expect(readSearch({ type: "tv", genre: "27" }, 2026).genre).toBeNull();
    expect(readSearch({ type: "movie", genre: "27" }, 2026).genre).toBe(27);
  });
});

describe("searchHref", () => {
  it("leaves out defaults", () => {
    expect(searchHref({ sort: "popular", page: 1 })).toBe("/search");
  });

  it("round-trips", () => {
    const search = readSearch({ type: "tv", genre: "18", year: "2020", sort: "newest" }, 2026);
    const url = new URL(searchHref({ ...search, page: 2 }), "https://filmlist.test");
    expect(readSearch(Object.fromEntries(url.searchParams), 2026)).toEqual({ ...search, page: 2 });
  });

  it("keeps only the type for a search by name", () => {
    expect(searchHref({ query: "a & b", type: "tv", genre: 18 })).toBe("/search?q=a+%26+b&type=tv");
  });
});

it("links a genre to its own type", () => {
  expect(genreHref("movie", "Horror")).toBe("/search?type=movie&genre=27");
  expect(genreHref("tv", "Horror")).toBeNull();
});

it("reads the watchlist's filters", () => {
  expect(readWatchlistView({ status: "WATCHED", type: "tv", sort: "name" })).toEqual({
    status: "WATCHED",
    type: "tv",
    sort: "name",
  });
  expect(readWatchlistView({ status: "watched", type: "x", sort: ["bad"] })).toEqual({
    status: null,
    type: null,
    sort: "added",
  });
});

describe("sortSaved", () => {
  const saved = [
    { name: "Movie 10", rating: null, date: "2020-01-01" },
    { name: "Movie 2", rating: 7, date: null },
    { name: "alien", rating: 8, date: "1979-05-25" },
  ].map((title) => ({ title: title as TitleDetails }));
  const names = (sort: Parameters<typeof sortSaved>[1]) =>
    sortSaved(saved, sort).map(({ title }) => title.name);

  it("sorts, with missing values last", () => {
    expect(names("added")).toEqual(["Movie 10", "Movie 2", "alien"]);
    expect(names("name")).toEqual(["alien", "Movie 2", "Movie 10"]);
    expect(names("rating")).toEqual(["alien", "Movie 2", "Movie 10"]);
    expect(names("release")).toEqual(["Movie 10", "alien", "Movie 2"]);
  });
});
