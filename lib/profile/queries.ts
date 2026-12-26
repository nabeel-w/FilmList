import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getRelation } from "@/lib/friends/store";
import type { CoverColour, Friend, Visibility } from "@/lib/generated/prisma/enums";
import { canSeeWatchlist, trustedPicture } from "./access";

export interface Person {
  id: string;
  name: string;
  /** As the person typed it, or null while they have not chosen one. */
  username: string | null;
  bio: string | null;
  picture: string | null;
  friend: Friend;
  cover: CoverColour;
}

const personFields = {
  id: true,
  name: true,
  username: true,
  displayUsername: true,
  image: true,
  profile: true,
} as const;

interface PersonRow {
  id: string;
  name: string;
  username: string | null;
  displayUsername: string | null;
  image: string | null;
  profile: {
    bio: string | null;
    avatarPath: string | null;
    friend: Friend;
    cover: CoverColour;
    watchlistVisibility: Visibility;
    recommendations: boolean;
  } | null;
}

function toPerson(row: PersonRow): Person {
  return {
    id: row.id,
    name: row.name,
    username: row.username && (row.displayUsername ?? row.username),
    bio: row.profile?.bio ?? null,
    picture: row.profile?.avatarPath
      ? `/media/${row.profile.avatarPath}`
      : trustedPicture(row.image),
    friend: row.profile?.friend ?? "WAVING",
    cover: row.profile?.cover ?? "LILAC",
  };
}

/** The signed-in person with their settings, or null. */
export const getViewer = cache(async () => {
  const user = await getCurrentUser();
  if (!user) return null;
  const row = await db().user.findUnique({ where: { id: user.id }, select: personFields });
  if (!row) return null;
  return {
    ...toPerson(row),
    email: user.email,
    hasUploadedPicture: Boolean(row.profile?.avatarPath),
    watchlistVisibility: row.profile?.watchlistVisibility ?? ("PRIVATE" as const),
    recommendations: row.profile?.recommendations ?? false,
  };
});

const findByUsername = cache(async (username: string) => {
  await connection(); // profiles are read per visit, never while prerendering
  return db().user.findUnique({
    where: { username: username.toLowerCase() },
    select: personFields,
  });
});

export async function getPerson(username: string): Promise<Person | null> {
  const row = await findByUsername(username);
  return row && toPerson(row);
}

/** Keeps the order of the ids. */
export async function getPeople(ids: string[]): Promise<Person[]> {
  if (ids.length === 0) return [];
  const rows = await db().user.findMany({ where: { id: { in: ids } }, select: personFields });
  const people = new Map(rows.map((row) => [row.id, toPerson(row)]));
  return ids.flatMap((id) => people.get(id) ?? []);
}

/**
 * A profile as the current visitor may see it. For other people, a private watchlist gives the same
 * result as an empty one, so nothing on the page can tell them apart.
 */
export async function getProfile(username: string) {
  const [row, viewer] = await Promise.all([findByUsername(username), getCurrentUser()]);
  if (!row) return null;
  const isOwner = viewer?.id === row.id;
  const watchlistVisibility = row.profile?.watchlistVisibility ?? "PRIVATE";
  const items = canSeeWatchlist({ id: row.id, watchlistVisibility }, viewer?.id ?? null)
    ? await db().watchlistItem.findMany({
        where: { userId: row.id },
        orderBy: { updatedAt: "desc" },
      })
    : [];
  return {
    person: toPerson(row),
    isOwner,
    /** Null for visitors who are not signed in. */
    relation: viewer && !isOwner ? await getRelation(viewer.id, row.id) : null,
    /** Only told to the owner. */
    visibility: isOwner ? watchlistVisibility : null,
    items,
  };
}
