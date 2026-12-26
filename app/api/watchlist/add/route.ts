import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import User from "@/models/users";
import { connectToDB } from "@/utils/database";

async function parseMovieId(req: Request): Promise<string | null> {
  const body: unknown = await req.json().catch(() => null);
  if (typeof body !== "object" || body === null || !("movieId" in body)) return null;
  const id = String(body.movieId);
  return /^\d+$/.test(id) ? id : null;
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user.id) return NextResponse.json({ err: "Not signed in" }, { status: 401 });
  const movieId = await parseMovieId(req);
  if (!movieId) return NextResponse.json({ err: "Invalid Movie ID" }, { status: 400 });

  try {
    await connectToDB();
    // The filter makes adding the same movie twice a no-op.
    await User.updateOne(
      { _id: session.user.id, "movies.id": { $ne: movieId } },
      { $push: { movies: { id: movieId, watched: false } } },
    );
    return NextResponse.json({ message: "Done" });
  } catch (error) {
    console.error("Failed to add to a watchlist", error);
    return NextResponse.json({ err: "Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user.id) return NextResponse.json({ err: "Not signed in" }, { status: 401 });
  const movieId = await parseMovieId(req);
  if (!movieId) return NextResponse.json({ err: "Invalid Movie ID" }, { status: 400 });

  try {
    await connectToDB();
    const result = await User.updateOne(
      { _id: session.user.id, "movies.id": movieId },
      { $set: { "movies.$.watched": true } },
    );
    if (result.matchedCount === 0) {
      return NextResponse.json({ err: "Movie not in watchlist" }, { status: 404 });
    }
    return NextResponse.json({ message: "Marked as Watched" });
  } catch (error) {
    console.error("Failed to update a watchlist", error);
    return NextResponse.json({ err: "Server Error" }, { status: 500 });
  }
}
