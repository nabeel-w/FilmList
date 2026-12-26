import "server-only";
import { db } from "@/lib/db";

/*
 * Every change is one statement that also checks who may make it, so two people acting at the same
 * moment cannot leave a friendship half done.
 */

/** The database keeps one row per pair, with the ids in this order. */
function pairOf(a: string, b: string) {
  return a < b ? { userLowId: a, userHighId: b } : { userLowId: b, userHighId: a };
}

export type Relation = "none" | "sent" | "received" | "friends";

export async function getRelation(me: string, other: string): Promise<Relation> {
  if (me === other) return "none";
  const row = await db().friendship.findUnique({
    where: { userLowId_userHighId: pairOf(me, other) },
  });
  if (!row) return "none";
  if (row.status === "ACCEPTED") return "friends";
  return row.requesterId === me ? "sent" : "received";
}

/** Asks someone to be friends. If they already asked, this accepts. */
export async function requestFriend(me: string, other: string): Promise<Relation> {
  if (me === other) return "none";
  const { userLowId, userHighId } = pairOf(me, other);
  await db().$executeRaw`
    INSERT INTO "friendship" ("userLowId", "userHighId", "requesterId")
    VALUES (${userLowId}, ${userHighId}, ${me})
    ON CONFLICT ("userLowId", "userHighId") DO UPDATE
    SET "status" = 'ACCEPTED', "acceptedAt" = now()
    WHERE "friendship"."status" = 'PENDING' AND "friendship"."requesterId" <> ${me}`;
  return getRelation(me, other);
}

/** Only the person who was asked can accept. */
export async function acceptFriend(me: string, other: string): Promise<boolean> {
  const { count } = await db().friendship.updateMany({
    where: { ...pairOf(me, other), status: "PENDING", requesterId: other },
    data: { status: "ACCEPTED", acceptedAt: new Date() },
  });
  return count === 1;
}

/** Declines a request that was received, or takes back one that was sent. */
export async function dropRequest(me: string, other: string): Promise<boolean> {
  const { count } = await db().friendship.deleteMany({
    where: { ...pairOf(me, other), status: "PENDING" },
  });
  return count === 1;
}

export async function removeFriend(me: string, other: string): Promise<boolean> {
  const { count } = await db().friendship.deleteMany({
    where: { ...pairOf(me, other), status: "ACCEPTED" },
  });
  return count === 1;
}

/** For someone who accepts an invite link: the inviter already agreed by sharing it. */
export async function befriendInviter(me: string, inviter: string): Promise<void> {
  if (me === inviter) return;
  const { userLowId, userHighId } = pairOf(me, inviter);
  await db().$executeRaw`
    INSERT INTO "friendship" ("userLowId", "userHighId", "requesterId", "status", "acceptedAt")
    VALUES (${userLowId}, ${userHighId}, ${inviter}, 'ACCEPTED', now())
    ON CONFLICT ("userLowId", "userHighId") DO UPDATE
    SET "status" = 'ACCEPTED', "acceptedAt" = now()
    WHERE "friendship"."status" = 'PENDING'`;
}

/** The ids on the other side of each friendship and open request, newest first. */
export async function getConnections(me: string) {
  const rows = await db().friendship.findMany({
    where: { OR: [{ userLowId: me }, { userHighId: me }] },
    orderBy: { createdAt: "desc" },
  });
  const ids = (wanted: (row: (typeof rows)[number]) => boolean) =>
    rows.filter(wanted).map((row) => (row.userLowId === me ? row.userHighId : row.userLowId));
  return {
    friends: ids((row) => row.status === "ACCEPTED"),
    received: ids((row) => row.status === "PENDING" && row.requesterId !== me),
    sent: ids((row) => row.status === "PENDING" && row.requesterId === me),
  };
}

export function countReceivedRequests(me: string): Promise<number> {
  return db().friendship.count({
    where: {
      OR: [{ userLowId: me }, { userHighId: me }],
      status: "PENDING",
      requesterId: { not: me },
    },
  });
}
