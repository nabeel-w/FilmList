import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { TmdbError, tmdbGet } from "./client";
import { isDisplayable, mapMixed, mapMovie, mapMovieDetails, mapTv, mapTvDetails } from "./map";
import {
  mixedSummarySchema,
  movieDetailsSchema,
  movieSummarySchema,
  pageOf,
  tvDetailsSchema,
  tvSummarySchema,
} from "./schemas";
import type { MediaType, TitleDetails, TitlePage, TitleSummary } from "./types";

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

async function searchPage(query: string, page: number): Promise<TitlePage> {
  "use cache: remote";
  cacheLife("hours");
  cacheTag("tmdb", "search");

  const data = await tmdbGet("/search/multi", pageOf(mixedSummarySchema), {
    query,
    page,
    include_adult: "false",
  });
  return {
    titles: displayable(data.results.map(mapMixed)),
    page: data.page,
    totalPages: Math.min(data.total_pages, MAX_PAGE),
  };
}

/** Equivalent queries share one cache entry. */
function normalizeQuery(query: string): string {
  return query.trim().replace(/\s+/g, " ").toLowerCase().slice(0, 100);
}

export async function searchTitles(query: string, page = 1): Promise<TitlePage> {
  const normalized = normalizeQuery(query);
  if (!normalized) return { titles: [], page: 1, totalPages: 0 };
  return searchPage(normalized, Math.min(Math.max(1, Math.trunc(page)), MAX_PAGE));
}

/** Returns null for a title that does not exist. */
export async function getTitle(
  mediaType: MediaType,
  id: number,
  region: string,
): Promise<TitleDetails | null> {
  "use cache: remote";
  cacheLife("days");
  cacheTag("tmdb", `title-${mediaType}-${id}`);

  try {
    if (mediaType === "movie") {
      const raw = await tmdbGet(`/movie/${id}`, movieDetailsSchema, {
        append_to_response: `${DETAIL_PARTS},credits,release_dates`,
      });
      return mapMovieDetails(raw, region);
    }
    const raw = await tmdbGet(`/tv/${id}`, tvDetailsSchema, {
      append_to_response: `${DETAIL_PARTS},aggregate_credits,content_ratings`,
    });
    return mapTvDetails(raw, region);
  } catch (error) {
    if (error instanceof TmdbError && error.reason === "not-found") return null;
    throw error;
  }
}
