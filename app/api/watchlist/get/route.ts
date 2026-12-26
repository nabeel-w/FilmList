import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import User from "@/models/users";
import { connectToDB } from "@/utils/database";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user.id) return NextResponse.json({ err: "Not signed in" }, { status: 401 });

  try {
    await connectToDB();
    const user = await User.findById(session.user.id);
    if (!user) return NextResponse.json({ err: "User not found" }, { status: 401 });
    return NextResponse.json({ movies: user.movies });
  } catch (error) {
    console.error("Failed to load a watchlist", error);
    return NextResponse.json({ err: "Server Error" }, { status: 500 });
  }
}
