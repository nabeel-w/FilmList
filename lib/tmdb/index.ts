import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { BrowseSort } from "@/lib/filters";
import { DEFAULT_REGION } from "@/lib/region";
import { TmdbError, tmdbGet } from "./client";
import {
  isDisplayable,
  mapMixed,
  mapMovie,
  mapMovieDetails,
  mapTv,
  mapTvDetails,
  mapWatchOptions,
} from "./map";
import {
  mixedSummarySchema,
  movieDetailsSchema,
  movieSummarySchema,
  pageOf,
  tvDetailsSchema,
  tvSummarySchema,
  watchProvidersSchema,
} from "./schemas";
import type { MediaType, TitleDetails, TitlePage, TitleSummary, WatchOptions } from "./types";

/*
 * Every function here is cached and shared by all visitors, so none of them may read user data.
 * "remote" keeps entries in the platform's shared cache. The default in-memory cache is separate on
 * each serverless instance and would call TMDB again from every one of them.
 *
 * Lifetimes: trending "hours", search "hours", details "days".
 * Thrown errors are never cached.
 */

/** TMDB rejects pages above 500. */
const MAX_PAGE = 500;
const DETAIL_PARTS = "videos,recommendations,watch/providers";

const displayable = (titles: (TitleSummary | null)[]) =>
  titles.filter((title): title is TitleSummary => title !== null && isDisplayable(title));

export async function getTrending(mediaType: MediaType): Promise<TitleSummary[]> {
  "use cache: remote";
  cacheLife("hours");
  cacheTag("tmdb", `trending-${mediaType}`);

  const path = `/trending/${mediaType}/week`;
  if (mediaType === "movie") {
    const { results } = await tmdbGet(path, pageOf(movieSummarySchema));
    return displayable(results.map(mapMovie));
  }
  const { results } = await tmdbGet(path, pageOf(tvSummarySchema));
  return displayable(results.map(mapTv));
}

/** The most popular titles overall, for the sitemap. */
export async function getPopular(mediaType: MediaType, page: number): Promise<TitleSummary[]> {
  "use cache: remote";
  cacheLife("days");
  cacheTag("tmdb", `popular-${mediaType}`);

  if (mediaType === "movie") {
    const { results } = await tmdbGet("/movie/popular", pageOf(movieSummarySchema), { page });
    return displayable(results.map(mapMovie));
  }
  const { results } = await tmdbGet("/tv/popular", pageOf(tvSummarySchema), { page });
  return displayable(results.map(mapTv));
}

/** One page of titles of a single type. */
async function typedPage(
  path: string,
  mediaType: MediaType,
  params: Record<string, string | number>,
): Promise<TitlePage> {
  if (mediaType === "movie") {
    const data = await tmdbGet(path, pageOf(movieSummarySchema), params);
    return toPage(data, data.results.map(mapMovie));
  }
  const data = await tmdbGet(path, pageOf(tvSummarySchema), params);
  return toPage(data, data.results.map(mapTv));
}

const toPage = (
  data: { page: number; total_pages: number },
  titles: (TitleSummary | null)[],
): TitlePage => ({
  titles: displayable(titles),
  page: data.page,
  totalPages: Math.min(data.total_pages, MAX_PAGE),
});

interface Browse {
  mediaType: MediaType;
  genre: number | null;
  year: number | null;
  sort: BrowseSort;
  page: number;
  /** YYYY-MM-DD, so that "newest" does not start with titles that are not out yet. */
  today: string;
}

export async function browseTitles(browse: Browse): Promise<TitlePage> {
  "use cache: remote";
  cacheLife("hours");
  cacheTag("tmdb", "browse");

  const { mediaType, genre, year, sort, page, today } = browse;
  const date = mediaType === "movie" ? "primary_release_date" : "first_air_date";
  const yearField = mediaType === "movie" ? "primary_release_year" : "first_air_date_year";
  const order = { popular: "popularity", rating: "vote_average", newest: date }[sort];
  return typedPage(`/discover/${mediaType}`, mediaType, {
    page: Math.min(page, MAX_PAGE),
    include_adult: "false",
    sort_by: `${order}.desc`,
    // A handful of votes says little about how good a title is.
    "vote_count.gte": sort === "rating" ? 200 : 10,
    ...(sort === "newest" && { [`${date}.lte`]: today }),
    ...(genre && { with_genres: genre }),
    ...(year && { [yearField]: year }),
  });
}

async function searchPage(
  query: string,
  page: number,
  mediaType: MediaType | null,
): Promise<TitlePage> {
  "use cache: remote";
  cacheLife("hours");
  cacheTag("tmdb", "search");

  const params = { query, page, include_adult: "false" };
  if (mediaType) return typedPage(`/search/${mediaType}`, mediaType, params);
  const data = await tmdbGet("/search/multi", pageOf(mixedSummarySchema), params);
  return toPage(data, data.results.map(mapMixed));
}

/** Equivalent queries share one cache entry. */
function normalizeQuery(query: string): string {
  return query.trim().replace(/\s+/g, " ").toLowerCase().slice(0, 100);
}

export async function searchTitles(
  query: string,
  page = 1,
  mediaType: MediaType | null = null,
): Promise<TitlePage> {
  const normalized = normalizeQuery(query);
  if (!normalized) return { titles: [], page: 1, totalPages: 0 };
  return searchPage(normalized, Math.min(Math.max(1, Math.trunc(page)), MAX_PAGE), mediaType);
}

/** Where to watch a title outside the default country, which getTitle already includes. */
export async function getWatchOptions(
  mediaType: MediaType,
  id: number,
  region: string,
): Promise<WatchOptions | null> {
  "use cache: remote";
  cacheLife("days");
  cacheTag("tmdb", `title-${mediaType}-${id}`);

  return mapWatchOptions(
    await tmdbGet(`/${mediaType}/${id}/watch/providers`, watchProvidersSchema),
    region,
  );
}

/** Returns null for a title that does not exist. */
export async function getTitle(mediaType: MediaType, id: number): Promise<TitleDetails | null> {
  "use cache: remote";
  cacheLife("days");
  cacheTag("tmdb", `title-${mediaType}-${id}`);

  try {
    if (mediaType === "movie") {
      const raw = await tmdbGet(`/movie/${id}`, movieDetailsSchema, {
        append_to_response: `${DETAIL_PARTS},credits,release_dates`,
      });
      return mapMovieDetails(raw, DEFAULT_REGION);
    }
    const raw = await tmdbGet(`/tv/${id}`, tvDetailsSchema, {
      append_to_response: `${DETAIL_PARTS},aggregate_credits,content_ratings`,
    });
    return mapTvDetails(raw, DEFAULT_REGION);
  } catch (error) {
    if (error instanceof TmdbError && error.reason === "not-found") return null;
    throw error;
  }
}
