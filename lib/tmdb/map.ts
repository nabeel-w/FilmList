import type { z } from "zod";
import { GENRES } from "./genres";
import type {
  mixedSummarySchema,
  movieDetailsSchema,
  movieSummarySchema,
  tvDetailsSchema,
  tvSummarySchema,
  watchProvidersSchema,
} from "./schemas";
import type { MediaType, TitleDetails, TitleSummary, WatchOptions } from "./types";

const MAX_CAST = 12;
/** Shown when the user's region has no certification of its own. */
const FALLBACK_REGION = "US";

type MovieSummary = z.output<typeof movieSummarySchema>;
type TvSummary = z.output<typeof tvSummarySchema>;
type MovieDetails = z.output<typeof movieDetailsSchema>;
type TvDetails = z.output<typeof tvDetailsSchema>;

function mapCommon(raw: Omit<MovieSummary | TvSummary, "genre_ids">) {
  return {
    id: raw.id,
    overview: raw.overview ?? "",
    posterPath: raw.poster_path,
    backdropPath: raw.backdrop_path,
    rating: raw.vote_count > 0 ? raw.vote_average : null,
    voteCount: raw.vote_count,
  };
}

const genreNames = (mediaType: MediaType, ids: number[]) =>
  ids.flatMap((id) => GENRES[mediaType][id] ?? []);

export function mapMovie(raw: MovieSummary): TitleSummary {
  return {
    ...mapCommon(raw),
    mediaType: "movie",
    name: raw.title,
    date: raw.release_date,
    genres: genreNames("movie", raw.genre_ids),
  };
}

export function mapTv(raw: TvSummary): TitleSummary {
  return {
    ...mapCommon(raw),
    mediaType: "tv",
    name: raw.name,
    date: raw.first_air_date,
    genres: genreNames("tv", raw.genre_ids),
  };
}

export function mapMixed(raw: z.output<typeof mixedSummarySchema>): TitleSummary | null {
  if (raw.media_type === "movie") return mapMovie(raw);
  if (raw.media_type === "tv") return mapTv(raw);
  return null;
}

/**
 * Whether a title has enough information to be worth showing in feeds, search and recommendations.
 * Titles a user has saved are always shown, whatever they lack.
 */
export function isDisplayable(title: TitleSummary): boolean {
  return Boolean(
    title.posterPath && title.name.trim() && title.overview && title.date && title.genres.length,
  );
}

function pickTrailer(videos: MovieDetails["videos"]["results"]): string | null {
  const youtube = videos.filter((video) => video.site === "YouTube");
  const trailers = youtube.filter((video) => video.type === "Trailer");
  const best =
    trailers.find((video) => video.official) ??
    trailers[0] ??
    youtube.find((video) => video.type === "Teaser");
  return best?.key ?? null;
}

export function mapWatchOptions(
  raw: z.output<typeof watchProvidersSchema>,
  region: string,
): WatchOptions | null {
  const local = raw.results[region];
  if (!local) return null;
  const map = (list: typeof local.flatrate) =>
    list.map((item) => ({
      id: item.provider_id,
      name: item.provider_name,
      logoPath: item.logo_path,
    }));
  return {
    link: local.link,
    stream: map(local.flatrate),
    rent: map(local.rent),
    buy: map(local.buy),
  };
}

function mapDetails(raw: MovieDetails | TvDetails, region: string) {
  const language = raw.spoken_languages.find((item) => item.iso_639_1 === raw.original_language);
  return {
    genres: raw.genres.map((genre) => genre.name),
    tagline: raw.tagline,
    status: raw.status,
    language: language?.english_name ?? raw.original_language?.toUpperCase() ?? null,
    trailerKey: pickTrailer(raw.videos.results),
    watchOptions: mapWatchOptions(raw["watch/providers"], region),
  };
}

function forRegion<Item extends { iso_3166_1: string }>(
  items: Item[],
  region: string,
  read: (item: Item) => string | null | undefined,
): string | null {
  for (const code of [region, FALLBACK_REGION]) {
    const match = items.find((item) => item.iso_3166_1 === code);
    const value = match && read(match);
    if (value) return value;
  }
  return null;
}

export function mapMovieDetails(raw: MovieDetails, region: string): TitleDetails {
  return {
    ...mapCommon(raw),
    ...mapDetails(raw, region),
    mediaType: "movie",
    name: raw.title,
    date: raw.release_date,
    runtimeMinutes: raw.runtime || null,
    certification: forRegion(
      raw.release_dates.results,
      region,
      (item) => item.release_dates.find((release) => release.certification)?.certification,
    ),
    makers: raw.credits.crew.filter((member) => member.job === "Director").map(({ name }) => name),
    cast: raw.credits.cast.slice(0, MAX_CAST).map((member) => ({
      id: member.id,
      name: member.name,
      role: member.character,
      photoPath: member.profile_path,
    })),
    recommendations: raw.recommendations.results.map(mapMovie).filter(isDisplayable),
    show: null,
  };
}

export function mapTvDetails(raw: TvDetails, region: string): TitleDetails {
  const next = raw.next_episode_to_air;
  return {
    ...mapCommon(raw),
    ...mapDetails(raw, region),
    mediaType: "tv",
    name: raw.name,
    date: raw.first_air_date,
    runtimeMinutes: raw.episode_run_time[0] ?? null,
    certification: forRegion(raw.content_ratings.results, region, (item) => item.rating),
    makers: raw.created_by.map(({ name }) => name),
    cast: raw.aggregate_credits.cast.slice(0, MAX_CAST).map((member) => ({
      id: member.id,
      name: member.name,
      role: member.roles[0]?.character ?? null,
      photoPath: member.profile_path,
    })),
    recommendations: raw.recommendations.results.map(mapTv).filter(isDisplayable),
    show: {
      seasonCount: raw.number_of_seasons,
      episodeCount: raw.number_of_episodes,
      // Season 0 holds specials.
      seasons: raw.seasons
        .filter((season) => season.season_number > 0 && season.episode_count > 0)
        .map((season) => ({
          id: season.id,
          number: season.season_number,
          name: season.name,
          episodeCount: season.episode_count,
          date: season.air_date,
          posterPath: season.poster_path,
        })),
      nextEpisode: next?.air_date
        ? {
            name: next.name,
            date: next.air_date,
            season: next.season_number,
            episode: next.episode_number,
          }
        : null,
    },
  };
}
