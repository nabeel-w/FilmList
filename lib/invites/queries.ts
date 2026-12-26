import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { findListInvite } from "@/lib/lists/store";
import { getPeople, type Person } from "@/lib/profile/queries";
import { countAttempt, isOverLimit, visitorAddress } from "@/lib/rate-limit";
import { readCode } from "./code";
import { findInvite } from "./store";

/** Only wrong codes count, so a popular link never locks anyone out. */
const WRONG_CODES = { action: "wrong-invite", max: 20, minutes: 15 };

export interface Invitation {
  code: string;
  inviter: Person;
  /** The list to join, or null for an invitation to become friends. */
  list: { id: string; name: string } | null;
  /** Who and what decorates the ticket. */
  look: Pick<Person, "friend" | "cover">;
  heading: string;
}

/** Looks up a code from a link. Runs once per request, so one visit counts once. */
export const openInvite = cache(async (value: string): Promise<Invitation | null> => {
  await connection();
  const code = readCode(value);
  if (!code) return null;
  const visitor = await visitorAddress();
  if (await isOverLimit(WRONG_CODES, visitor)) return null;
  const [invite, listInvite] = await Promise.all([findInvite(code), findListInvite(code)]);
  const inviterId = invite?.inviterId ?? listInvite?.ownerId;
  if (!inviterId) {
    await countAttempt(WRONG_CODES, visitor);
    return null;
  }
  const [inviter] = await getPeople([inviterId]);
  if (!inviter) return null;
  if (!listInvite) {
    return {
      code,
      inviter,
      list: null,
      look: inviter,
      heading: `${inviter.name} saved you a seat`,
    };
  }
  const { id, name, friend, cover } = listInvite.list;
  return {
    code,
    inviter,
    list: { id, name },
    look: { friend, cover },
    heading: `You are invited to “${name}”`,
  };
});
