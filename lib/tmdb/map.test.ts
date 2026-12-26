import { describe, expect, it } from "vitest";
import { isDisplayable, mapMixed, mapMovieDetails, mapTvDetails } from "./map";
import { mixedSummarySchema, movieDetailsSchema, tvDetailsSchema } from "./schemas";
import type { TitleSummary } from "./types";

const title: TitleSummary = {
  mediaType: "movie",
  id: 1,
  name: "Film",
  overview: "Something happens.",
  posterPath: "/p.jpg",
  backdropPath: null,
  date: "2024-01-01",
  rating: null,
  voteCount: 0,
  genres: ["Drama"],
};

describe("isDisplayable", () => {
  it("accepts a complete title, even one that is unreleased and unrated", () => {
    expect(isDisplayable({ ...title, date: "2099-01-01" })).toBe(true);
  });

  it.each([
    ["poster", { posterPath: null }],
    ["name", { name: " " }],
    ["overview", { overview: "" }],
    ["date", { date: null }],
    ["genre", { genres: [] }],
  ])("rejects a title without a %s", (_, change) => {
    expect(isDisplayable({ ...title, ...change })).toBe(false);
  });
});

describe("mapMixed", () => {
  const parse = (raw: unknown) => mapMixed(mixedSummarySchema.parse(raw));

  it("maps TV shows and treats empty strings as missing", () => {
    expect(
      parse({
        media_type: "tv",
        id: 2,
        name: "Show",
        overview: "",
        first_air_date: "",
        genre_ids: [18, 1],
      }),
    ).toMatchObject({ mediaType: "tv", name: "Show", date: null, genres: ["Drama"], rating: null });
  });

  it("drops people", () => {
    expect(parse({ media_type: "person", id: 3, name: "Someone" })).toBeNull();
  });
});

const page = { page: 1, total_pages: 1, results: [] };
const details = {
  id: 1,
  overview: "Text",
  poster_path: "/p.jpg",
  vote_average: 8.1,
  vote_count: 10,
  genres: [{ id: 18, name: "Drama" }],
  original_language: "hi",
  spoken_languages: [{ iso_639_1: "hi", english_name: "Hindi" }],
  videos: {
    results: [
      { key: "clip", site: "YouTube", type: "Clip", official: true },
      { key: "fan", site: "YouTube", type: "Trailer", official: false },
      { key: "real", site: "YouTube", type: "Trailer", official: true },
      { key: "vimeo", site: "Vimeo", type: "Trailer", official: true },
    ],
  },
  "watch/providers": {
    results: {
      IN: {
        link: "https://example.com/in",
        flatrate: [{ provider_id: 8, provider_name: "Netflix", logo_path: "/n.jpg" }],
      },
    },
  },
};

describe("mapMovieDetails", () => {
  const raw = movieDetailsSchema.parse({
    ...details,
    title: "Film",
    release_date: "2024-01-01",
    runtime: 0,
    credits: {
      cast: [{ id: 5, name: "Actor", character: "", profile_path: null }],
      crew: [
        { name: "Dana", job: "Director" },
        { name: "Pat", job: "Producer" },
      ],
    },
    release_dates: {
      results: [
        { iso_3166_1: "US", release_dates: [{ certification: "" }, { certification: "PG-13" }] },
        { iso_3166_1: "IN", release_dates: [{ certification: "" }] },
      ],
    },
    recommendations: page,
  });

  it("picks the official trailer, the director and the language", () => {
    expect(mapMovieDetails(raw, "IN")).toMatchObject({
      trailerKey: "real",
      makers: ["Dana"],
      language: "Hindi",
      runtimeMinutes: null,
      cast: [{ name: "Actor", role: null }],
    });
  });

  it("falls back to the US certification", () => {
    expect(mapMovieDetails(raw, "IN").certification).toBe("PG-13");
  });

  it("shows providers only for the requested region", () => {
    expect(mapMovieDetails(raw, "IN").watchOptions?.stream[0]?.name).toBe("Netflix");
    expect(mapMovieDetails(raw, "FR").watchOptions).toBeNull();
  });
});

describe("mapTvDetails", () => {
  it("skips specials and seasons without episodes", () => {
    const season = { id: 1, name: "S", air_date: null, poster_path: null };
    const raw = tvDetailsSchema.parse({
      ...details,
      name: "Show",
      first_air_date: "2020-01-01",
      seasons: [
        { ...season, season_number: 0, episode_count: 4 },
        { ...season, season_number: 1, episode_count: 8 },
        { ...season, season_number: 2, episode_count: 0 },
      ],
      aggregate_credits: { cast: [] },
      content_ratings: { results: [] },
      recommendations: page,
    });
    expect(mapTvDetails(raw, "IN").show?.seasons.map((item) => item.number)).toEqual([1]);
  });
});
