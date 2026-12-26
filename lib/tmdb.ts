const BASE_URL = "https://api.themoviedb.org/3";

export class TmdbError extends Error {
  constructor(readonly status: number) {
    super(`TMDB responded with ${status}`);
    this.name = "TmdbError";
  }
}

/** Server-side only: sends the TMDB token. */
export async function tmdbFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${process.env.API_READ_ACCESS_TOKEN}`,
    },
  });
  if (!response.ok) throw new TmdbError(response.status);
  return (await response.json()) as T;
}
