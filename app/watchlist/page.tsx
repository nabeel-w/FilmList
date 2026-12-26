"use client";

import { useEffect, useState } from "react";
import ErrorAlert from "@/components/ErrorAlert";
import MovieCard from "@/components/MovieCard";
import { useSession } from "@/lib/auth-client";
import type { MovieDetails, MovieDetailsResponse, WatchlistEntry } from "@/types/tmdb";

interface WatchlistMovie {
  movie: MovieDetails;
  watched: boolean;
}

async function loadWatchlist(): Promise<WatchlistMovie[]> {
  const response = await fetch("/api/watchlist");
  if (!response.ok) throw new Error(`Request failed with ${response.status}`);
  const { movies } = (await response.json()) as { movies: WatchlistEntry[] };

  const loaded = await Promise.all(
    movies.map(async ({ id, watched }) => {
      const details = await fetch(`/api/getMovie?id=${id}`);
      if (!details.ok) return null;
      const { movieData } = (await details.json()) as MovieDetailsResponse;
      return movieData ? { movie: movieData, watched } : null;
    }),
  );
  return loaded.filter((item) => item !== null);
}

export default function WatchlistPage() {
  const { data: session, isPending } = useSession();
  const userId = session?.user.id;
  const [items, setItems] = useState<WatchlistMovie[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    loadWatchlist()
      .then(setItems)
      .catch(() => setError("Could not load your watchlist"));
  }, [userId]);

  return (
    <div>
      <h2 className="head_text text-center">Watchlist</h2>
      {!isPending && !session && (
        <h3 className="m-10 text-center text-3xl text-red-600">You aren&apos;t logged in</h3>
      )}
      {error && <ErrorAlert message={error} onClose={() => setError(null)} />}
      <div className="mt-28 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-4">
        {items.map(({ movie, watched }) => (
          <MovieCard key={movie.id} movie={movie} inWatchlist watched={watched} />
        ))}
      </div>
    </div>
  );
}
