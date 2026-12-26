const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/";

export function tmdbImage(path: string, size: "w92" | "w185" | "w342" | "w500" | "w1280"): string {
  return `${IMAGE_BASE_URL}${size}${path}`;
}

export function formatRuntime(minutes: number | null): string | null {
  if (!minutes || minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}m`;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

export function yearOf(date: string | null): string | null {
  return date?.match(/^\d{4}/)?.[0] ?? null;
}

/** TMDB's own 0 to 10 scale, with one decimal. */
export function formatRating(rating: number | null): string | null {
  return rating === null ? null : rating.toFixed(1);
}

export function titleHref(title: { mediaType: "movie" | "tv"; id: number }): string {
  return `/${title.mediaType}/${title.id}`;
}

/** Formats a YYYY-MM-DD date without shifting it across time zones. */
export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}
