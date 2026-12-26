"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { redrawImage } from "@/lib/images";
import { COVER_VALUES, FRIEND_VALUES } from "@/lib/profile/options";
import { countAttempt } from "@/lib/rate-limit";
import { discardFile, saveImage, takeUpload } from "@/lib/storage";
import { LIST_DESCRIPTION_MAX_LENGTH, LIST_NAME_MAX_LENGTH, MAX_LISTS, MAX_TITLES } from "./rules";
import * as store from "./store";

type Failure = { ok: false; error: string };
type Result = { ok: true } | Failure;

const SIGNED_OUT: Failure = { ok: false, error: "Sign in to use lists" };
const REFUSED: Failure = { ok: false, error: "That is not possible on this list any more" };
const INVALID: Failure = { ok: false, error: "Something in the form is not valid" };
const COVER_SIZE = { width: 1280, height: 720 };
const CHANGES = { action: "list-change", max: 60, minutes: 60 };

const detailsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Give your list a name")
    .max(LIST_NAME_MAX_LENGTH, `Use at most ${LIST_NAME_MAX_LENGTH} characters`),
  description: z
    .string()
    .trim()
    .max(LIST_DESCRIPTION_MAX_LENGTH, `Use at most ${LIST_DESCRIPTION_MAX_LENGTH} characters`)
    .transform((value) => value || null),
  friend: z.enum(FRIEND_VALUES),
  cover: z.enum(COVER_VALUES),
});
const id = z.string().min(1).max(64);
const role = z.enum(["EDITOR", "VIEWER"]);
const titleSchema = z
  .object({
    mediaType: z.enum(["movie", "tv"]),
    id: z.number().int().positive().max(2_147_483_647),
  })
  .transform((title) => ({
    mediaType: title.mediaType === "movie" ? ("MOVIE" as const) : ("TV" as const),
    tmdbId: title.id,
  }));

/** Runs a change for the signed-in person. The store checks what they may do. */
async function change(run: (me: string) => Promise<boolean>): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const done = await run(user.id);
  refresh(); // also when nothing changed, because the page was out of date
  return done ? { ok: true } : REFUSED;
}

type ListField = "name" | "description";
export type ListFormResult =
  | { ok: true; id: string }
  | { ok: false; error?: string; fields?: Partial<Record<ListField, string>> };

/** Creates a list, or changes one when an id is given. */
export async function saveList(listId: string | null, form: FormData): Promise<ListFormResult> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const parsed = detailsSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const { name, description } = z.flattenError(parsed.error).fieldErrors;
    return name || description
      ? { ok: false, fields: { name: name?.[0], description: description?.[0] } }
      : INVALID;
  }
  if (listId !== null) {
    const known = id.safeParse(listId).data;
    if (!known || !(await store.updateList(user.id, known, parsed.data))) return REFUSED;
    refresh();
    return { ok: true, id: known };
  }
  if (!(await countAttempt(CHANGES, user.id))) {
    return { ok: false, error: "That is a lot of lists. Try again in an hour." };
  }
  const created = await store.createList(user.id, parsed.data);
  if (!created) return { ok: false, error: `You can own ${MAX_LISTS} lists. Delete one first.` };
  return { ok: true, id: created };
}

export async function finishCoverUpload(listId: string, path: string): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const upload = await takeUpload(user.id, path);
  const image = upload && (await redrawImage(upload, COVER_SIZE));
  if (!image) return { ok: false, error: "Use a JPEG, PNG or WebP picture" };
  const coverPath = await saveImage("lists", image);
  const known = id.safeParse(listId).data;
  if (!known || !(await store.setListCover(user.id, known, coverPath))) {
    await discardFile(coverPath);
    return REFUSED;
  }
  refresh();
  return { ok: true };
}

export async function removeCover(listId: string): Promise<Result> {
  const known = id.safeParse(listId).data;
  return known ? change((me) => store.setListCover(me, known, null)) : INVALID;
}

export async function deleteList(listId: string): Promise<Result> {
  const known = id.safeParse(listId).data;
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  // No refresh: the page of this list would turn into "not found" before the browser moves on.
  return known && (await store.deleteList(user.id, known)) ? { ok: true } : REFUSED;
}

export async function markListSeen(listId: string): Promise<void> {
  const known = id.safeParse(listId).data;
  const user = await getCurrentUser();
  if (user && known && (await store.markSeen(user.id, known))) refresh();
}

export async function leaveList(listId: string): Promise<Result> {
  const known = id.safeParse(listId).data;
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  return known && (await store.leaveList(user.id, known)) ? { ok: true } : REFUSED;
}

export async function setTitleOnList(
  listId: string,
  title: z.input<typeof titleSchema>,
  wanted: boolean,
): Promise<Result> {
  const known = id.safeParse(listId).data;
  const parsed = titleSchema.safeParse(title).data;
  if (!known || !parsed) return INVALID;
  if (wanted !== true) return change((me) => store.removeTitle(me, known, parsed));
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const result = await store.addTitle(user.id, known, parsed);
  if (result === "full") return { ok: false, error: `This list is full, at ${MAX_TITLES} titles` };
  refresh();
  return result === "added" ? { ok: true } : REFUSED;
}

const memberSchema = z.discriminatedUnion("change", [
  z.object({ change: z.literal("add"), userId: id, role }),
  z.object({ change: z.literal("role"), userId: id, role }),
  z.object({ change: z.literal("remove"), userId: id }),
  z.object({ change: z.literal("transfer"), userId: id }),
]);
export type MemberChange = z.infer<typeof memberSchema>;

export async function changeMember(listId: string, input: MemberChange): Promise<Result> {
  const known = id.safeParse(listId).data;
  const member = memberSchema.safeParse(input).data;
  if (!known || !member) return INVALID;
  const { userId } = member;
  return change((me) => {
    switch (member.change) {
      case "add":
        return store.addFriendToList(me, known, userId, member.role);
      case "role":
        return store.setMemberRole(me, known, userId, member.role);
      case "remove":
        return store.removeMember(me, known, userId);
      case "transfer":
        return store.transferList(me, known, userId);
    }
  });
}

/** Creates a new link with this role, or turns the current one off. */
export async function setListInvite(listId: string, inviteRole: string | null): Promise<Result> {
  const known = id.safeParse(listId).data;
  if (!known) return INVALID;
  if (inviteRole === null) return change((me) => store.deleteListInvite(me, known));
  const parsed = role.safeParse(inviteRole).data;
  return parsed ? change((me) => store.createListInvite(me, known, parsed)) : INVALID;
}
