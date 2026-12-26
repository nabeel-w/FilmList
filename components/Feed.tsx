"use client";

import { Search } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { MovieSummary } from "@/types/tmdb";
import ErrorAlert from "./ErrorAlert";
import LoadingCard from "./LoadingCard";
import MovieCard from "./MovieCard";

const MIN_QUERY_LENGTH = 2;

async function fetchMovies(url: string): Promise<MovieSummary[]> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request failed with ${response.status}`);
  const data = (await response.json()) as { results: MovieSummary[] };
  return data.results;
}

export default function Feed() {
  const [popular, setPopular] = useState<MovieSummary[]>([]);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<{ query: string; results: MovieSummary[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchMovies("/api/getFeed")
      .then(setPopular)
      .catch(() => setError("Could not load popular movies"))
      .finally(() => setLoading(false));
  }, []);

  function handleChange(value: string) {
    setQuery(value);
    if (value.trim().length < MIN_QUERY_LENGTH) setSearch(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const term = query.trim();
    if (term.length < MIN_QUERY_LENGTH) return;
    setLoading(true);
    setError(null);
    try {
      setSearch({
        query: term,
        results: await fetchMovies(`/api/search?name=${encodeURIComponent(term)}`),
      });
    } catch {
      setError("Search failed, please try again");
    } finally {
      setLoading(false);
    }
  }

  function scrollToInput() {
    if (!inputRef.current) return;
    const top = inputRef.current.getBoundingClientRect().top + window.scrollY - 15;
    window.scrollTo({ top, behavior: "smooth" });
  }

  const movies = search ? search.results : popular;

  return (
    <>
      <form
        role="search"
        className="relative z-0 mb-3 mt-3 w-full p-5 sm:mb-0"
        onSubmit={handleSubmit}
      >
        <input
          ref={inputRef}
          type="search"
          aria-label="Search movies"
          className="search_input"
          placeholder="Search Movie"
          value={query}
          onChange={(event) => handleChange(event.target.value)}
          onFocus={scrollToInput}
        />
        <button type="submit" aria-label="Search" className="absolute inset-y-0 right-0 px-10 py-2">
          <Search className="size-4" aria-hidden="true" />
        </button>
      </form>
      {error && <ErrorAlert message={error} onClose={() => setError(null)} />}
      <h2 className="mb-4 mt-4 font-satoshi text-3xl font-semibold sm:mb-2">
        {search ? `Results For: ${search.query}` : "Popular"}
      </h2>
      {search?.results.length === 0 && !loading && (
        <h3 className="mb-4 mt-4 font-satoshi text-xl font-semibold sm:mb-2">
          No Results Found: Try Again
        </h3>
      )}
      <div className="grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-4">
        {loading
          ? Array.from({ length: 8 }, (_, index) => <LoadingCard key={index} />)
          : movies.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
      </div>
    </>
  );
}
