"use client";

import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import Image from "next/image";
import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { genreNames, imageUrl, releaseYear, starRating } from "@/lib/movie";
import type { MovieDetails, MovieSummary } from "@/types/tmdb";

const STAR_PATH =
  "M20.924 7.625a1.523 1.523 0 0 0-1.238-1.044l-5.051-.734-2.259-4.577a1.534 1.534 0 0 0-2.752 0L7.365 5.847l-5.051.734A1.535 1.535 0 0 0 1.463 9.2l3.656 3.563-.863 5.031a1.532 1.532 0 0 0 2.226 1.616L11 17.033l4.518 2.375a1.534 1.534 0 0 0 2.226-1.617l-.863-5.03L20.537 9.2a1.523 1.523 0 0 0 .387-1.575Z";

interface MovieCardProps {
  movie: MovieSummary | MovieDetails;
  /** Shows the "mark as watched" control. */
  inWatchlist?: boolean;
  watched?: boolean;
}

export default function MovieCard({
  movie,
  inWatchlist = false,
  watched: initiallyWatched = false,
}: MovieCardProps) {
  const [watched, setWatched] = useState(initiallyWatched);
  const genres =
    "genres" in movie ? movie.genres.map((genre) => genre.name) : genreNames(movie.genre_ids);
  const rating = starRating(movie.vote_average);

  async function markWatched(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault(); // the card itself is a link
    if (watched) return;
    const response = await fetch("/api/watchlist/add", {
      method: "PATCH",
      body: JSON.stringify({ movieId: movie.id }),
    });
    if (response.ok) setWatched(true);
  }

  return (
    <Link href={`/movies?id=${movie.id}`}>
      <div className={`max-w-sm overflow-hidden rounded shadow-lg ${watched ? "opacity-50" : ""}`}>
        {movie.poster_path ? (
          <Image
            className="w-full"
            width={500}
            height={750}
            src={imageUrl(movie.poster_path)}
            alt={`${movie.title} poster`}
          />
        ) : (
          <div className="flex-center aspect-[2/3] w-full bg-gray-200 text-gray-500">No poster</div>
        )}
        <div className="px-6 py-4">
          <div className="mb-2 text-xl font-bold">{movie.title}</div>
          <p className="ms-1 text-sm font-semibold text-gray-500">{releaseYear(movie.release_date)}</p>
        </div>
        <div className="mb-5 ms-6 mt-2.5 flex items-center">
          {[1, 2, 3, 4, 5].map((star) => (
            <svg
              key={star}
              className={`mr-1 h-4 w-4 ${star <= Math.floor(Number(rating)) ? "text-yellow-300" : "text-gray-200"}`}
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              viewBox="0 0 22 20"
            >
              <path d={STAR_PATH} />
            </svg>
          ))}
          <span className="ml-3 mr-2 rounded bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
            {rating}
          </span>
          {inWatchlist && (
            <button
              type="button"
              aria-label={watched ? "Watched" : "Mark as watched"}
              className={`${watched ? "green_btn" : "black_btn"} me-2 ms-3`}
              onClick={markWatched}
            >
              <CheckCircleOutlineIcon />
            </button>
          )}
        </div>
        <div className="px-6 pb-2 pt-4">
          {genres.map((genre) => (
            <span
              key={genre}
              className="mb-2 mr-2 inline-block rounded-full bg-gray-200 px-3 py-1 text-sm font-semibold text-gray-700"
            >
              {genre}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
