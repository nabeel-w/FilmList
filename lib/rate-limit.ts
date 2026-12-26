import "server-only";
import { headers } from "next/headers";
import { db } from "./db";

interface Limit {
  /** What is counted, such as "friend-request". */
  action: string;
  max: number;
  minutes: number;
}

/** Counts one attempt. Returns false once there were more than the limit allows. */
export async function countAttempt(limit: Limit, who: string): Promise<boolean> {
  const now = new Date();
  await db().actionLimit.deleteMany({ where: { resetAt: { lte: now } } });
  const { count } = await db().actionLimit.upsert({
    where: { key: `${limit.action}:${who}` },
    create: {
      key: `${limit.action}:${who}`,
      count: 1,
      resetAt: new Date(now.getTime() + limit.minutes * 60_000),
    },
    update: { count: { increment: 1 } },
  });
  return count <= limit.max;
}

/** Checks without counting, for limits on failed attempts only. */
export async function isOverLimit(limit: Limit, who: string): Promise<boolean> {
  const row = await db().actionLimit.findUnique({ where: { key: `${limit.action}:${who}` } });
  return row !== null && row.resetAt > new Date() && row.count >= limit.max;
}

/** The visitor's address. Vercel sets this header itself, so visitors cannot choose it there. */
export async function visitorAddress(): Promise<string> {
  return (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
