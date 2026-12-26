import "server-only";
import { db } from "@/lib/db";
import { getConnections } from "./store";

const DAYS = 30;
const MAX_ENTRIES = 12;
/** So that one busy friend does not push out everyone else. */
const MAX_PER_FRIEND = 4;

/**
 * What friends saved or watched lately, newest first. Only from watchlists that are public right now,
 * so making one private also takes its titles out of here.
 */
export async function getFriendActivity(me: string) {
  const { friends } = await getConnections(me);
  if (friends.length === 0) return [];
  const items = await db().watchlistItem.findMany({
    where: {
      userId: { in: friends },
      user: { profile: { watchlistVisibility: "PUBLIC" } },
      updatedAt: { gte: new Date(Date.now() - DAYS * 86_400_000) },
    },
    orderBy: { updatedAt: "desc" },
    select: { id: true, userId: true, mediaType: true, tmdbId: true, status: true },
    take: 100,
  });
  const perFriend = new Map<string, number>();
  return items
    .filter(({ userId }) => {
      const count = (perFriend.get(userId) ?? 0) + 1;
      perFriend.set(userId, count);
      return count <= MAX_PER_FRIEND;
    })
    .slice(0, MAX_ENTRIES);
}
