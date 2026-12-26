import { NextResponse } from "next/server";
import { TmdbError, tmdbFetch } from "@/lib/tmdb";
import type { MovieDetails, MovieDetailsResponse } from "@/types/tmdb";

interface ProvidersResponse {
  results: Record<string, MovieDetailsResponse["providers"]>;
}

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id || !/^\d+$/.test(id)) {
    return NextResponse.json({ err: "Invalid Movie ID" }, { status: 400 });
  }

  try {
    const [movieData, providers] = await Promise.all([
      tmdbFetch<MovieDetails>(`/movie/${id}?language=en-US`),
      tmdbFetch<ProvidersResponse>(`/movie/${id}/watch/providers`),
    ]);
    const body: MovieDetailsResponse = { movieData, providers: providers.results.IN };
    return NextResponse.json(body);
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) {
      return NextResponse.json({ err: "Movie not found" }, { status: 404 });
    }
    console.error("Failed to load a movie", error);
    return NextResponse.json({ err: "Server Error" }, { status: 500 });
  }
}
