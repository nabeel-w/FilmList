export interface Genre {
  id: number;
  name: string;
}

interface MovieBase {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  release_date?: string;
  vote_average: number;
}

/** A movie as returned by TMDB list endpoints (trending, search). */
export interface MovieSummary extends MovieBase {
  genre_ids: number[];
}

/** A movie as returned by the TMDB details endpoint. */
export interface MovieDetails extends MovieBase {
  genres: Genre[];
  runtime: number | null;
}

export interface WatchProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

export interface MovieDetailsResponse {
  movieData?: MovieDetails;
  providers?: { flatrate?: WatchProvider[] };
}

export interface WatchlistEntry {
  id: string;
  watched: boolean;
}
