"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { updateRecommendations } from "@/lib/recommendations/update";

const titleSchema = z.object({
  mediaType: z.enum(["movie", "tv"]).transform((value) => (value === "movie" ? "MOVIE" : "TV")),
  id: z.number().int().positive().max(2_147_483_647),
});
const statusSchema = z.enum(["PLANNED", "WATCHING", "WATCHED"]);

export type ActionResult = { ok: true } | { ok: false; error: string };
export type TitleRef = z.input<typeof titleSchema>;
export type WatchStatus = z.infer<typeof statusSchema>;

const SIGNED_OUT: ActionResult = { ok: false, error: "Sign in to use your watchlist" };
const NOT_SAVED: ActionResult = { ok: false, error: "That title is not on your watchlist" };
const MAX_FAVOURITES = 6;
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
  after(() => updateRecommendations(user.id));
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

/** Favourites are shown at the top of a public profile, so there is room for a few. */
export async function setFavourite(input: TitleRef, favourite: boolean): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const title = titleSchema.safeParse(input).data;
  if (!title || typeof favourite !== "boolean") return INVALID;

  if (favourite) {
    const count = await db().watchlistItem.count({ where: { userId: user.id, favourite: true } });
    if (count >= MAX_FAVOURITES) {
      return { ok: false, error: `You can have ${MAX_FAVOURITES} favourites. Remove one first.` };
    }
  }
  const { count } = await db().watchlistItem.updateMany({
    where: { userId: user.id, mediaType: title.mediaType, tmdbId: title.id },
    data: { favourite },
  });
  if (count === 0) return NOT_SAVED;
  after(() => updateRecommendations(user.id));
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
  if (count === 0) return NOT_SAVED;
  after(() => updateRecommendations(user.id));
  refresh();
  return { ok: true };
}
