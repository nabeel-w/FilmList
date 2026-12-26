import { createServer } from "node:http";

/*
 * Stands in for TMDB, so that the browser tests need no key and always see the same titles.
 * The title 404 does not exist, and asking for 500 fails.
 */

const NAMES = ["Paper Lanterns", "The Last Matinee", "Salt and Static", "Midnight Bakery"];

const summary = (mediaType: string, id: number) => {
  const name = `${NAMES[id % NAMES.length]} ${id}`;
  const date = "2024-05-17";
  return {
    id,
    media_type: mediaType,
    overview: "Four friends, one projector and a very long night.",
    poster_path: "/poster.jpg",
    backdrop_path: "/backdrop.jpg",
    vote_average: 7.5,
    vote_count: 1200,
    genre_ids: [35],
    ...(mediaType === "movie"
      ? { title: name, release_date: date }
      : { name, first_air_date: date }),
  };
};

const list = (mediaType: string, page = 1) => ({
  page,
  total_pages: 3,
  results: Array.from({ length: 12 }, (_, index) => summary(mediaType, index + 1)),
});

const provider = (id: number, name: string) => ({
  provider_id: id,
  provider_name: name,
  logo_path: "/logo.jpg",
});
const providers = {
  results: {
    IN: { link: "https://example.test/in", flatrate: [provider(1, "Stream India")] },
    US: { link: "https://example.test/us", rent: [provider(2, "Rent America")] },
  },
};

const cast = [
  { id: 1, name: "Robin Vale", profile_path: "/robin.jpg", character: "Projectionist" },
  { id: 2, name: "Sam Okoro", profile_path: null, character: "Usher" },
];

const details = (mediaType: string, id: number) => ({
  ...summary(mediaType, id),
  genres: [{ id: 35, name: "Comedy" }],
  tagline: "Stay for the credits.",
  status: "Released",
  original_language: "en",
  spoken_languages: [{ iso_639_1: "en", english_name: "English" }],
  videos: { results: [{ key: "trailer", site: "YouTube", type: "Trailer", official: true }] },
  "watch/providers": providers,
  recommendations: list(mediaType),
  ...(mediaType === "movie"
    ? {
        runtime: 104,
        credits: { cast, crew: [{ name: "Ines Moreau", job: "Director" }] },
        release_dates: { results: [] },
      }
    : {
        number_of_seasons: 1,
        number_of_episodes: 8,
        seasons: [{ id: 1, name: "Season 1", season_number: 1, episode_count: 8 }],
        aggregate_credits: {
          cast: cast.map(({ character, ...person }) => ({ ...person, roles: [{ character }] })),
        },
        content_ratings: { results: [] },
      }),
});

function answer(url: URL): unknown {
  const page = Number(url.searchParams.get("page") ?? 1);
  const [, , first, second = "", third] = url.pathname.split("/"); // after "/3"
  if (first === "trending" || first === "discover") return list(second, page);
  if (first === "search") {
    const query = url.searchParams.get("query") ?? "";
    const titles = second === "multi" ? [...list("movie").results, ...list("tv").results] : null;
    const results = (titles ?? list(second).results).filter((title) =>
      JSON.stringify(title).toLowerCase().includes(query),
    );
    return { page: 1, total_pages: 1, results };
  }
  if (first !== "movie" && first !== "tv") return null;
  if (second === "popular") return list(first, page);
  if (second === "404") return null;
  if (second === "500") throw new Error("This title always fails");
  return third === "watch" ? providers : details(first, Number(second));
}

createServer((request, response) => {
  let status = 200;
  let body: unknown;
  try {
    body = answer(new URL(request.url ?? "/", "http://localhost"));
    if (body === null) status = 404;
  } catch {
    status = 500;
  }
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body ?? {}));
}).listen(Number(process.env.PORT), "127.0.0.1");
