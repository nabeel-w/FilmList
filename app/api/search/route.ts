import { NextResponse } from "next/server";
import { tmdbFetch } from "@/lib/tmdb";
import type { MovieSummary } from "@/types/tmdb";

export async function GET(req: Request) {
  const query = new URL(req.url).searchParams.get("name")?.trim();
  if (!query) return NextResponse.json({ results: [] });

  const params = new URLSearchParams({
    query,
    include_adult: "false",
    language: "en-US",
    page: "1",
  });
  try {
    const { results } = await tmdbFetch<{ results: MovieSummary[] }>(`/search/movie?${params}`);
    return NextResponse.json({ results });
  } catch (error) {
    console.error("Search failed", error);
    return NextResponse.json({ err: "Server Error" }, { status: 500 });
  }
}
