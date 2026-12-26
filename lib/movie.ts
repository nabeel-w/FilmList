import type { Genre } from "@/types/tmdb";

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/";

const GENRES: readonly Genre[] = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Science Fiction" },
  { id: 10770, name: "TV Movie" },
  { id: 53, name: "Thriller" },
  { id: 10752, name: "War" },
  { id: 37, name: "Western" },
];

export function genreNames(ids: readonly number[]): string[] {
  return ids.flatMap((id) => GENRES.find((genre) => genre.id === id)?.name ?? []);
}

export function imageUrl(path: string, size: "w200" | "w500" = "w500"): string {
  return `${IMAGE_BASE_URL}${size}${path}`;
}

/** Converts TMDB's 0-10 average to the 0-5 scale shown in the UI. */
export function starRating(voteAverage: number): string {
  return (voteAverage / 2).toFixed(1);
}

export function formatRuntime(minutes: number | null | undefined): string | null {
  if (!minutes || minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}m`;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

export function releaseYear(date: string | null | undefined): string | null {
  return date?.match(/^\d{4}/)?.[0] ?? null;
}
