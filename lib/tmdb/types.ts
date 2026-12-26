/** FilmList's own model. Components use these types and never see raw TMDB responses. */

export type MediaType = "movie" | "tv";

export interface TitleSummary {
  mediaType: MediaType;
  id: number;
  name: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  /** Release or first air date, as YYYY-MM-DD. */
  date: string | null;
  /** 0 to 10, or null when nobody has voted. */
  rating: number | null;
  voteCount: number;
  genres: string[];
}

interface CastMember {
  id: number;
  name: string;
  role: string | null;
  photoPath: string | null;
}

export interface WatchProvider {
  id: number;
  name: string;
  logoPath: string;
}

export interface WatchOptions {
  link: string;
  stream: WatchProvider[];
  rent: WatchProvider[];
  buy: WatchProvider[];
}

interface Season {
  id: number;
  number: number;
  name: string;
  episodeCount: number;
  date: string | null;
  posterPath: string | null;
}

export interface TitleDetails extends TitleSummary {
  tagline: string | null;
  status: string | null;
  language: string | null;
  certification: string | null;
  runtimeMinutes: number | null;
  /** Directors of a movie, or creators of a show. */
  makers: string[];
  cast: CastMember[];
  trailerKey: string | null;
  watchOptions: WatchOptions | null;
  recommendations: TitleSummary[];
  /** Only for TV. */
  show: {
    seasonCount: number;
    episodeCount: number;
    seasons: Season[];
    nextEpisode: { name: string; date: string; season: number; episode: number } | null;
  } | null;
}

export interface TitlePage {
  titles: TitleSummary[];
  page: number;
  totalPages: number;
}
