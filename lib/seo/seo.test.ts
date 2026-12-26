import { describe, expect, it } from "vitest";
import type { TitleDetails, WatchProvider } from "@/lib/tmdb/types";
import { titleMetadata } from "./metadata";
import { serializeStructuredData, titleStructuredData } from "./structured-data";
import { shorten, summarize } from "./summary";

const provider = (name: string): WatchProvider => ({ id: 1, name, logoPath: "/l.jpg" });
const person = (name: string) => ({ id: 1, name, role: null, photoPath: null });

const movie: TitleDetails = {
  mediaType: "movie",
  id: 7,
  name: "Film",
  overview: "Something happens.",
  posterPath: "/p.jpg",
  backdropPath: null,
  date: "2024-02-27",
  rating: 8.1,
  voteCount: 100,
  genres: ["Drama"],
  tagline: null,
  status: "Released",
  language: "English",
  certification: "PG-13",
  runtimeMinutes: 167,
  makers: ["Ana One"],
  cast: ["Bo Two", "Cy Three", "Di Four", "Ed Five"].map(person),
  trailerKey: null,
  watchOptions: {
    link: "https://example.com",
    stream: [provider("Netflix")],
    rent: ["A", "B", "C", "D"].map(provider),
    buy: [provider("E")],
  },
  recommendations: [],
  show: null,
};

const show: TitleDetails = {
  ...movie,
  mediaType: "tv",
  makers: ["Ana One", "Bo Two"],
  runtimeMinutes: null,
  watchOptions: null,
  show: { seasonCount: 1, episodeCount: 7, seasons: [], nextEpisode: null },
};

describe("summarize", () => {
  it("states the facts of a movie", () => {
    expect(summarize(movie)).toBe(
      "Film (2024) is a movie directed by Ana One, starring Bo Two, Cy Three and Di Four. " +
        "It runs for 2h 47m. " +
        "In India, you can stream it on Netflix, or rent it on A, B, C and more.",
    );
  });

  it("states the facts of a show that is not available", () => {
    expect(summarize(show)).toBe(
      "Film (2024) is a TV show created by Ana One and Bo Two, starring Bo Two, Cy Three and Di Four. " +
        "It has 1 season and 7 episodes. It is not available online in India yet.",
    );
  });

  it("leaves out what is unknown", () => {
    const bare = { ...movie, date: null, makers: [], cast: [], runtimeMinutes: null };
    expect(summarize({ ...bare, watchOptions: null })).toBe(
      "Film is a movie. It is not available online in India yet.",
    );
  });
});

describe("shorten", () => {
  it("cuts at a word and keeps the limit", () => {
    expect(shorten("one two, three", 10)).toBe("one two…");
    expect(shorten("short", 10)).toBe("short");
    expect(shorten("x".repeat(300))).toHaveLength(160);
  });
});

describe("titleMetadata", () => {
  it("starts the description with where to watch", () => {
    expect(titleMetadata(movie).description).toBe(
      "In India, you can stream Film on Netflix, or rent it on A, B, C and more. Something happens.",
    );
  });

  it("promises where to watch only when the page can answer it", () => {
    expect(titleMetadata(movie).title).toBe("Where to watch Film (2024)");
    expect(titleMetadata(show).title).toBe("Film (2024)");
  });

  it("points to the title's own address and share image", () => {
    expect(titleMetadata(show)).toMatchObject({
      alternates: { canonical: "/tv/7" },
      openGraph: { type: "video.tv_show", images: [{ url: "/og/tv/7" }] },
    });
  });
});

describe("titleStructuredData", () => {
  it("describes a movie without TMDB's rating", () => {
    const data = titleStructuredData(movie);
    expect(data).toMatchObject({ "@type": "Movie", duration: "PT167M", contentRating: "PG-13" });
    expect(data).not.toHaveProperty("aggregateRating");
  });

  it("describes a show", () => {
    expect(titleStructuredData(show)).toMatchObject({
      "@type": "TVSeries",
      numberOfSeasons: 1,
      creator: [{ name: "Ana One" }, { name: "Bo Two" }],
    });
  });

  it("cannot close the script element it is placed in", () => {
    const html = serializeStructuredData(
      titleStructuredData({ ...movie, overview: "</script><script>alert(1)</script>" }),
    );
    expect(html).not.toContain("<");
  });
});
