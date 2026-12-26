import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { getPeople, type Person } from "@/lib/profile/queries";
import { countAttempt, isOverLimit, visitorAddress } from "@/lib/rate-limit";
import { readCode } from "./code";
import { findInvite } from "./store";

/** Only wrong codes count, so a popular link never locks anyone out. */
const WRONG_CODES = { action: "wrong-invite", max: 20, minutes: 15 };

/** Looks up a code from a link. Runs once per request, so one visit counts once. */
export const openInvite = cache(
  async (value: string): Promise<{ code: string; inviter: Person } | null> => {
    await connection();
    const code = readCode(value);
    if (!code) return null;
    const visitor = await visitorAddress();
    if (await isOverLimit(WRONG_CODES, visitor)) return null;
    const invite = await findInvite(code);
    if (!invite) {
      await countAttempt(WRONG_CODES, visitor);
      return null;
    }
    const [inviter] = await getPeople([invite.inviterId]);
    return inviter ? { code, inviter } : null;
  },
);
