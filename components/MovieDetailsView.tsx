"use client";

import Image from "next/image";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { formatRuntime, imageUrl, starRating } from "@/lib/movie";
import type {
  MovieDetails,
  MovieDetailsResponse,
  WatchlistEntry,
  WatchProvider,
} from "@/types/tmdb";
import ErrorAlert from "./ErrorAlert";
import LoadingPage from "./LoadingPage";

export default function MovieDetailsView({ movieId }: { movieId: string }) {
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [providers, setProviders] = useState<WatchProvider[]>([]);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch(`/api/getMovie?id=${encodeURIComponent(movieId)}`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed with ${response.status}`);
        const data = (await response.json()) as MovieDetailsResponse;
        if (!data.movieData) throw new Error("Missing movie");
        setMovie(data.movieData);
        setProviders(data.providers?.flatrate ?? []);
      })
      .catch(() => {
        setFailed(true);
        setError("This movie could not be loaded");
      });
  }, [movieId]);

  useEffect(() => {
    if (!signedIn) return;
    fetch("/api/watchlist/get")
      .then(async (response) => {
        if (!response.ok) return;
        const { movies } = (await response.json()) as { movies: WatchlistEntry[] };
        setInWatchlist(movies.some((entry) => entry.id === movieId));
      })
      .catch(() => setError("Could not check your watchlist"));
  }, [signedIn, movieId]);

  async function addToWatchlist() {
    if (!signedIn) return setError("Login for watchlist");
    try {
      const response = await fetch("/api/watchlist/add", {
        method: "POST",
        body: JSON.stringify({ movieId }),
      });
      if (!response.ok) throw new Error(`Request failed with ${response.status}`);
      setInWatchlist(true);
    } catch {
      setError("Could not add this movie to your watchlist");
    }
  }

  const alert = error && (
    <div className="mb-4 w-full">
      <ErrorAlert message={error} onClose={() => setError(null)} />
    </div>
  );
  if (!movie) return failed ? alert : <LoadingPage />;

  const facts = [movie.genres.map((genre) => genre.name).join(", "), formatRuntime(movie.runtime)];

  return (
    <>
      {alert}
      <div className="grid grid-cols-1 gap-5 rounded-md bg-white p-8 sm:flex">
        <div className="w-[90%] sm:w-[50%]">
          {movie.poster_path && (
            <Image
              src={imageUrl(movie.poster_path)}
              alt={`${movie.title} poster`}
              width={800}
              height={1200}
              className="mb-3 w-full rounded shadow-lg"
            />
          )}
          <div className="flex flex-col gap-2">
            {providers.map((provider) => (
              <div key={provider.provider_id} className="outline_btn p-2">
                <Image
                  src={imageUrl(provider.logo_path, "w200")}
                  alt=""
                  width={32}
                  height={32}
                  className="me-2 rounded-full"
                />
                <span className="font-satoshi font-medium">Watch on {provider.provider_name}</span>
              </div>
            ))}
            {providers.length === 0 && (
              <div className="outline_btn p-2">
                <span className="font-satoshi font-medium">Not Streaming Yet</span>
              </div>
            )}
          </div>
        </div>
        <div className="block w-[90%] rounded-lg border border-gray-200 bg-gray-100 p-6 shadow sm:w-full">
          <div className="mb-1 flex-wrap items-center sm:flex">
            <h1 className="me-2 text-2xl font-bold tracking-tight text-gray-900">{movie.title}</h1>
            <p className="mt-1 max-w-2xl text-sm font-light text-gray-500 sm:text-xl">
              {facts.filter(Boolean).join(" | ")}
            </p>
          </div>
          <p className="mb-3 ms-1 text-sm font-semibold text-gray-500 sm:mb-8">
            {movie.release_date}
            <span className="ml-3 mr-2 rounded bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
              {starRating(movie.vote_average)}
            </span>
          </p>
          <h2 className="mx-1 my-0.5 text-base font-semibold text-gray-400">Overview</h2>
          <p className="font-satoshi text-lg text-gray-600">{movie.overview}</p>
          <button
            type="button"
            className="black_btn mx-auto mt-10 sm:ms-2"
            disabled={inWatchlist}
            onClick={addToWatchlist}
          >
            {inWatchlist ? "In Watchlist" : signedIn ? "Add to Watchlist" : "Login For Watchlist"}
          </button>
        </div>
      </div>
    </>
  );
}
