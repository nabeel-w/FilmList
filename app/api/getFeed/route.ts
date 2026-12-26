import { NextResponse } from "next/server";
import { tmdbFetch } from "@/lib/tmdb";
import type { MovieSummary } from "@/types/tmdb";

export async function GET() {
  try {
    const data = await tmdbFetch<{ results: MovieSummary[] }>(
      "/trending/movie/week?language=en-IN",
    );
    return NextResponse.json({ results: data.results });
  } catch (error) {
    console.error("Failed to load the feed", error);
    return NextResponse.json({ err: "Server Error" }, { status: 500 });
  }
}
