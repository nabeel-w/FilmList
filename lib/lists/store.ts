import "server-only";
import { db } from "@/lib/db";
import type { CoverColour, Friend, MediaType } from "@/lib/generated/prisma/enums";
import { createCode } from "@/lib/invites/code";
import { discardFile } from "@/lib/storage";
import { EDIT_ROLES, MAX_LISTS, MAX_MEMBERS, MAX_TITLES, type GuestRole } from "./rules";

/*
 * Every function takes the person who asks as its first argument and checks their role itself, in the
 * same query where possible. Callers cannot forget the check. "false" means not allowed or not found,
 * which look the same on purpose.
 */

const INVITE_DAYS = 7;

const ownedBy = (userId: string) => ({ members: { some: { userId, role: "OWNER" as const } } });
const editableBy = (userId: string) => ({
  members: { some: { userId, role: { in: EDIT_ROLES } } },
});

export interface ListDetails {
  name: string;
  description: string | null;
  friend: Friend;
  cover: CoverColour;
}

export interface SavedTitle {
  mediaType: MediaType;
  tmdbId: number;
}

/** Returns the id of the new list, or null when the person has too many. */
export async function createList(me: string, details: ListDetails): Promise<string | null> {
  const count = await db().listMember.count({ where: { userId: me, role: "OWNER" } });
  if (count >= MAX_LISTS) return null;
  const { id } = await db().list.create({
    data: { ...details, members: { create: { userId: me, role: "OWNER" } } },
  });
  return id;
}

export async function updateList(me: string, listId: string, details: ListDetails) {
  const { count } = await db().list.updateMany({
    where: { id: listId, ...ownedBy(me) },
    data: details,
  });
  return count === 1;
}

/** Puts a new cover on the list, or removes it. The old file is deleted. */
export async function setListCover(me: string, listId: string, coverPath: string | null) {
  const list = await db().list.findFirst({ where: { id: listId, ...ownedBy(me) } });
  if (!list) return false;
  const { count } = await db().list.updateMany({
    where: { id: listId, ...ownedBy(me) },
    data: { coverPath },
  });
  if (count === 1) await discardFile(list.coverPath);
  return count === 1;
}

export async function deleteList(me: string, listId: string): Promise<boolean> {
  const list = await db().list.findFirst({ where: { id: listId, ...ownedBy(me) } });
  if (!list) return false;
  const { count } = await db().list.deleteMany({ where: { id: listId, ...ownedBy(me) } });
  if (count === 1) await discardFile(list.coverPath);
  return count === 1;
}

/** Everything a member may see, or null for everyone else. */
export async function getList(me: string, listId: string) {
  const list = await db().list.findFirst({
    where: { id: listId, members: { some: { userId: me } } },
    include: {
      items: { orderBy: { addedAt: "desc" } },
      members: { orderBy: { joinedAt: "asc" } },
      invite: true,
    },
  });
  const membership = list?.members.find((member) => member.userId === me);
  if (!list || !membership) return null;
  const { role, seenAt } = membership;
  const invite = list.invite && list.invite.expiresAt > new Date() ? list.invite : null;
  return { ...list, role, isNew: seenAt === null, invite: role === "OWNER" ? invite : null };
}

/** The lists someone is on, most recently changed first. */
export async function getLists(me: string) {
  const lists = await db().list.findMany({
    where: { members: { some: { userId: me } } },
    orderBy: { updatedAt: "desc" },
    include: {
      members: { orderBy: { joinedAt: "asc" }, select: { userId: true, seenAt: true } },
      _count: { select: { items: true } },
    },
  });
  return lists.map(({ _count, ...list }) => ({
    ...list,
    titleCount: _count.items,
    isNew: list.members.some((member) => member.userId === me && member.seenAt === null),
  }));
}

/** Lists that a friend added someone to and that they have not opened. */
export function countNewLists(me: string): Promise<number> {
  return db().listMember.count({ where: { userId: me, seenAt: null } });
}

export async function markSeen(me: string, listId: string): Promise<boolean> {
  const { count } = await db().listMember.updateMany({
    where: { listId, userId: me, seenAt: null },
    data: { seenAt: new Date() },
  });
  return count === 1;
}

/** The lists someone can add titles to, and whether this title is already there. */
export async function getListsForTitle(me: string, title: SavedTitle) {
  const lists = await db().list.findMany({
    where: editableBy(me),
    orderBy: { updatedAt: "desc" },
    select: { id: true, name: true, items: { where: title, select: { id: true } } },
  });
  return lists.map(({ id, name, items }) => ({ id, name, added: items.length > 0 }));
}

export async function addTitle(
  me: string,
  listId: string,
  title: SavedTitle,
): Promise<"added" | "full" | "refused"> {
  const list = await db().list.findFirst({
    where: { id: listId, ...editableBy(me) },
    select: { _count: { select: { items: true } } },
  });
  if (!list) return "refused";
  if (list._count.items >= MAX_TITLES) return "full";
  // Adding a title that is already there does nothing.
  await db().listItem.createMany({
    data: { listId, ...title, addedById: me },
    skipDuplicates: true,
  });
  await touch(listId);
  return "added";
}

export async function removeTitle(me: string, listId: string, title: SavedTitle) {
  const { count } = await db().listItem.deleteMany({
    where: { listId, ...title, list: editableBy(me) },
  });
  if (count === 1) await touch(listId);
  return count === 1;
}

/** Moves the list to the top for its members. */
async function touch(listId: string) {
  await db().list.updateMany({ where: { id: listId }, data: { updatedAt: new Date() } });
}

/** Adds someone, or does nothing if they are already on the list. Never changes a role. */
async function addMember(
  listId: string,
  userId: string,
  role: GuestRole,
  seenAt: Date | null,
): Promise<boolean> {
  if ((await db().listMember.count({ where: { listId } })) >= MAX_MEMBERS) return false;
  await db().listMember.createMany({
    data: { listId, userId, role, seenAt },
    skipDuplicates: true,
  });
  return true;
}

/** An owner can add their friends directly. Anyone else needs a link. */
export async function addFriendToList(me: string, listId: string, other: string, role: GuestRole) {
  const [list, friendship] = await Promise.all([
    db().list.findFirst({ where: { id: listId, ...ownedBy(me) }, select: { id: true } }),
    db().friendship.findFirst({
      where: {
        status: "ACCEPTED",
        OR: [
          { userLowId: me, userHighId: other },
          { userLowId: other, userHighId: me },
        ],
      },
    }),
  ]);
  return list && friendship ? addMember(listId, other, role, null) : false;
}

export async function setMemberRole(me: string, listId: string, other: string, role: GuestRole) {
  const { count } = await db().listMember.updateMany({
    where: { listId, userId: other, role: { not: "OWNER" }, list: ownedBy(me) },
    data: { role },
  });
  return count === 1;
}

export async function removeMember(me: string, listId: string, other: string): Promise<boolean> {
  const { count } = await db().listMember.deleteMany({
    where: { listId, userId: other, role: { not: "OWNER" }, list: ownedBy(me) },
  });
  return count === 1;
}

/** An owner has to hand the list over or delete it instead. */
export async function leaveList(me: string, listId: string): Promise<boolean> {
  const { count } = await db().listMember.deleteMany({
    where: { listId, userId: me, role: { not: "OWNER" } },
  });
  return count === 1;
}

/** The old owner stays on the list as an editor. */
export async function transferList(me: string, listId: string, other: string): Promise<boolean> {
  if (me === other) return false;
  return db().$transaction(async (transaction) => {
    const target = await transaction.listMember.count({ where: { listId, userId: other } });
    if (target === 0) return false;
    // First, because a list can only have one owner. This also locks out a second transfer.
    const { count } = await transaction.listMember.updateMany({
      where: { listId, userId: me, role: "OWNER" },
      data: { role: "EDITOR" },
    });
    if (count === 0) return false;
    // Fails, and undoes the step above, if the other person left in the meantime.
    await transaction.listMember.update({
      where: { listId_userId: { listId, userId: other } },
      data: { role: "OWNER" },
    });
    return true;
  });
}

/**
 * Before an account is deleted: each list it owns goes to the editor who has been there longest, or
 * else to a viewer. Lists without other members are deleted.
 */
export async function handOverLists(me: string): Promise<void> {
  const owned = await db().list.findMany({
    where: ownedBy(me),
    include: { members: { where: { userId: { not: me } }, orderBy: { joinedAt: "asc" } } },
  });
  for (const { id, members } of owned) {
    const heir = members.find((member) => member.role === "EDITOR") ?? members[0];
    if (heir) await transferList(me, id, heir.userId);
    else await deleteList(me, id);
  }
}

/** Creates a link. An earlier one stops working. */
export async function createListInvite(me: string, listId: string, role: GuestRole) {
  const list = await db().list.findFirst({ where: { id: listId, ...ownedBy(me) } });
  if (!list) return false;
  const values = {
    code: createCode(),
    role,
    expiresAt: new Date(Date.now() + INVITE_DAYS * 86_400_000),
  };
  await db().listInvite.upsert({
    where: { listId },
    create: { listId, ...values },
    update: { ...values, createdAt: new Date() },
  });
  return true;
}

export async function deleteListInvite(me: string, listId: string): Promise<boolean> {
  const { count } = await db().listInvite.deleteMany({ where: { listId, list: ownedBy(me) } });
  return count === 1;
}

/** What an invitation may show: the list's name and look, and who owns it. */
export async function findListInvite(code: string) {
  const invite = await db().listInvite.findFirst({
    where: { code, expiresAt: { gt: new Date() } },
    select: {
      role: true,
      list: {
        select: {
          id: true,
          name: true,
          friend: true,
          cover: true,
          members: { where: { role: "OWNER" }, select: { userId: true } },
        },
      },
    },
  });
  const ownerId = invite?.list.members[0]?.userId;
  if (!invite || !ownerId) return null;
  const { id, name, friend, cover } = invite.list;
  return { role: invite.role, ownerId, list: { id, name, friend, cover } };
}

export async function joinList(me: string, code: string): Promise<boolean> {
  const invite = await findListInvite(code);
  if (!invite || invite.role === "OWNER") return false;
  return addMember(invite.list.id, me, invite.role, new Date());
}

export async function isMember(me: string, listId: string): Promise<boolean> {
  return (await db().listMember.count({ where: { listId, userId: me } })) === 1;
}
