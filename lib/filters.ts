import { GENRES } from "@/lib/tmdb/genres";
import type { MediaType, TitleDetails } from "@/lib/tmdb/types";

/*
 * Filters live in the address, so that a page can be shared and the back button works. Anything that
 * is not valid is ignored. A default is left out of the address.
 */

export type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

const oneOf = <Value extends string>(value: string, allowed: Record<Value, unknown>) =>
  Object.hasOwn(allowed, value) ? (value as Value) : null;

export const TYPES: Record<MediaType, string> = { movie: "Movies", tv: "TV shows" };

export const BROWSE_SORTS = {
  popular: "Most popular",
  rating: "Highest rated",
  newest: "Newest",
};
export type BrowseSort = keyof typeof BROWSE_SORTS;

export const FIRST_YEAR = 1920;

export interface Search {
  query: string;
  type: MediaType | null;
  genre: number | null;
  year: number | null;
  sort: BrowseSort;
  page: number;
}

export function readSearch(params: SearchParams, currentYear: number): Search {
  const type = oneOf(first(params.type), TYPES);
  const genre = Number(first(params.genre));
  const year = Number(first(params.year));
  return {
    query: first(params.q),
    type,
    genre: Object.hasOwn(GENRES[type ?? "movie"], genre) ? genre : null,
    year: Number.isInteger(year) && year >= FIRST_YEAR && year <= currentYear ? year : null,
    sort: oneOf(first(params.sort), BROWSE_SORTS) ?? "popular",
    page: Math.max(1, Math.trunc(Number(first(params.page))) || 1),
  };
}

/** The address for a search. Leaves out what is missing or a default. */
export function searchHref(search: Partial<Search>): string {
  const params = new URLSearchParams();
  if (search.query) params.set("q", search.query);
  if (search.type) params.set("type", search.type);
  if (!search.query) {
    if (search.genre) params.set("genre", `${search.genre}`);
    if (search.year) params.set("year", `${search.year}`);
    if (search.sort && search.sort !== "popular") params.set("sort", search.sort);
  }
  if (search.page && search.page > 1) params.set("page", `${search.page}`);
  return params.size > 0 ? `/search?${params}` : "/search";
}

/** Null for a genre that cannot be browsed. */
export function genreHref(mediaType: MediaType, name: string): string | null {
  const id = Object.entries(GENRES[mediaType]).find(([, genre]) => genre === name)?.[0];
  return id ? searchHref({ type: mediaType, genre: Number(id) }) : null;
}

export const STATUSES = { PLANNED: "Plan to watch", WATCHING: "Watching", WATCHED: "Watched" };
export const WATCHLIST_SORTS = {
  added: "Recently added",
  name: "A to Z",
  rating: "Highest rated",
  release: "Newest release",
};

export function readWatchlistView(params: SearchParams) {
  return {
    status: oneOf(first(params.status), STATUSES),
    type: oneOf(first(params.type), TYPES),
    sort: oneOf(first(params.sort), WATCHLIST_SORTS) ?? "added",
  };
}

/** Expects the items with the newest first. Titles without a rating or date go last. */
export function sortSaved<Saved extends { title: TitleDetails }>(
  saved: Saved[],
  sort: keyof typeof WATCHLIST_SORTS,
): Saved[] {
  if (sort === "added") return saved;
  return saved.toSorted(({ title: a }, { title: b }) => {
    if (sort === "name") return a.name.localeCompare(b.name, "en", { numeric: true });
    if (sort === "rating") return (b.rating ?? -1) - (a.rating ?? -1);
    return (b.date ?? "").localeCompare(a.date ?? "");
  });
}

/** Options from a record, with the default first. */
export function toOptions(labels: Record<string, string>, defaultLabel?: string) {
  const options = Object.entries(labels).map(([value, label]) => ({ value, label }));
  return defaultLabel ? [{ value: "", label: defaultLabel }, ...options] : options;
}
