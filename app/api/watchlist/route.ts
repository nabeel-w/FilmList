import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import type { WatchlistEntry } from "@/types/tmdb";

const bodySchema = z.object({ movieId: z.coerce.number().int().positive().max(2_147_483_647) });

const unauthorized = () => NextResponse.json({ err: "Not signed in" }, { status: 401 });

async function parseMovieId(request: Request): Promise<number | null> {
  const body: unknown = await request.json().catch(() => null);
  return bodySchema.safeParse(body).data?.movieId ?? null;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const items = await db().watchlistItem.findMany({
    where: { userId: user.id, mediaType: "MOVIE" },
    orderBy: { addedAt: "desc" },
  });
  const movies: WatchlistEntry[] = items.map((item) => ({
    id: item.tmdbId,
    watched: item.status === "WATCHED",
  }));
  return NextResponse.json({ movies });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const tmdbId = await parseMovieId(request);
  if (!tmdbId) return NextResponse.json({ err: "Invalid Movie ID" }, { status: 400 });

  // Adding a title that is already there does nothing.
  await db().watchlistItem.createMany({
    data: { userId: user.id, mediaType: "MOVIE", tmdbId },
    skipDuplicates: true,
  });
  return NextResponse.json({ message: "Added" });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const tmdbId = await parseMovieId(request);
  if (!tmdbId) return NextResponse.json({ err: "Invalid Movie ID" }, { status: 400 });

  const { count } = await db().watchlistItem.updateMany({
    where: { userId: user.id, mediaType: "MOVIE", tmdbId },
    data: { status: "WATCHED" },
  });
  if (count === 0) return NextResponse.json({ err: "Movie not in watchlist" }, { status: 404 });
  return NextResponse.json({ message: "Marked as watched" });
}
