"use server";

import { refresh } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { usernameProblem } from "@/lib/auth-rules";
import { openInvite } from "@/lib/invites/queries";
import { createInvite, deleteInvite } from "@/lib/invites/store";
import { joinList } from "@/lib/lists/store";
import { getPerson } from "@/lib/profile/queries";
import { countAttempt } from "@/lib/rate-limit";
import {
  acceptFriend,
  befriendInviter,
  dropRequest,
  removeFriend,
  requestFriend,
  type Relation,
} from "./store";

type Result<Data = object> = ({ ok: true } & Data) | { ok: false; error: string };

const SIGNED_OUT = { ok: false, error: "Sign in to add friends" } as const;
const TOO_MANY = { ok: false, error: "That is a lot at once. Try again in an hour." } as const;
const REQUESTS = { action: "friend-request", max: 20, minutes: 60 };
const INVITES = { action: "new-invite", max: 20, minutes: 60 };

export async function addFriend(
  username: string,
): Promise<Result<{ relation: Relation; name: string }>> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  if (!(await countAttempt(REQUESTS, user.id))) return TOO_MANY;

  const wanted = typeof username === "string" ? username.trim().replace(/^@/, "") : "";
  const person = usernameProblem(wanted) ? null : await getPerson(wanted);
  if (!person) return { ok: false, error: "Nobody has that username. Check the spelling?" };
  if (person.id === user.id) return { ok: false, error: "That is you! Try a friend's username." };

  const relation = await requestFriend(user.id, person.id);
  refresh();
  return { ok: true, relation, name: person.name };
}

const CHANGES = { accept: acceptFriend, drop: dropRequest, remove: removeFriend };
export type FriendChange = keyof typeof CHANGES;

export async function changeFriend(change: FriendChange, otherId: string): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  if (!Object.hasOwn(CHANGES, change) || typeof otherId !== "string") {
    return { ok: false, error: "That did not work, please try again" };
  }
  const changed = await CHANGES[change](user.id, otherId);
  refresh(); // also when nothing changed, because the page was out of date
  return changed ? { ok: true } : { ok: false, error: "That request is no longer there" };
}

/** Also replaces the current link, which then stops working. */
export async function newInvite(): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  if (!(await countAttempt(INVITES, user.id))) return TOO_MANY;
  await createInvite(user.id);
  refresh();
  return { ok: true };
}

export async function turnOffInvite(): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  await deleteInvite(user.id);
  refresh();
  return { ok: true };
}

/** Accepts either kind of invitation. Says where to go next. */
export async function acceptInvite(
  code: string,
): Promise<Result<{ message: string; href: string }>> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const invite = typeof code === "string" ? await openInvite(code) : null;
  if (!invite) return { ok: false, error: "This invitation is no longer valid" };
  if (invite.inviter.id === user.id) return { ok: false, error: "This is your own invitation" };
  const { inviter, list } = invite;
  if (list) {
    if (!(await joinList(user.id, invite.code))) {
      return { ok: false, error: "This list is full, or its ticket is no longer valid" };
    }
    return { ok: true, message: `Welcome to “${list.name}”!`, href: `/lists/${list.id}` };
  }
  await befriendInviter(user.id, inviter.id);
  refresh();
  return { ok: true, message: `You and ${inviter.name} are friends now!`, href: "/friends" };
}
