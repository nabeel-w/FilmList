"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

const titleSchema = z.object({
  mediaType: z.enum(["movie", "tv"]).transform((value) => (value === "movie" ? "MOVIE" : "TV")),
  id: z.number().int().positive().max(2_147_483_647),
});
const statusSchema = z.enum(["PLANNED", "WATCHING", "WATCHED"]);

export type ActionResult = { ok: true } | { ok: false; error: string };
export type TitleRef = z.input<typeof titleSchema>;
export type WatchStatus = z.infer<typeof statusSchema>;

const SIGNED_OUT: ActionResult = { ok: false, error: "Sign in to use your watchlist" };
const INVALID: ActionResult = { ok: false, error: "That title is not valid" };

export async function addToWatchlist(input: TitleRef): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const title = titleSchema.safeParse(input).data;
  if (!title) return INVALID;

  // Adding a title that is already there does nothing.
  await db().watchlistItem.createMany({
    data: { userId: user.id, mediaType: title.mediaType, tmdbId: title.id },
    skipDuplicates: true,
  });
  refresh();
  return { ok: true };
}

export async function removeFromWatchlist(input: TitleRef): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const title = titleSchema.safeParse(input).data;
  if (!title) return INVALID;

  await db().watchlistItem.deleteMany({
    where: { userId: user.id, mediaType: title.mediaType, tmdbId: title.id },
  });
  refresh();
  return { ok: true };
}

export async function setWatchStatus(input: TitleRef, status: WatchStatus): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const title = titleSchema.safeParse(input).data;
  const parsedStatus = statusSchema.safeParse(status).data;
  if (!title || !parsedStatus) return INVALID;

  const { count } = await db().watchlistItem.updateMany({
    where: { userId: user.id, mediaType: title.mediaType, tmdbId: title.id },
    data: { status: parsedStatus },
  });
  if (count === 0) return { ok: false, error: "That title is not on your watchlist" };
  refresh();
  return { ok: true };
}
