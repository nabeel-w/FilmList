import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { befriendInviter } from "@/lib/friends/store";
import type { PrismaClient } from "@/lib/generated/prisma/client";
import { createTestDatabase, createTestUser } from "@/lib/testing/database";
import * as lists from "./store";

let database: PrismaClient;
const { discardFile } = vi.hoisted(() => ({ discardFile: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: () => database }));
vi.mock("@/lib/storage", () => ({ discardFile }));

const details = { name: "Friday", description: null, friend: "SODA", cover: "BLUSH" } as const;
const title = { mediaType: "MOVIE", tmdbId: 129 } as const;
let listId: string;

beforeAll(async () => {
  database = await createTestDatabase();
  for (const id of ["owner", "editor", "viewer", "stranger"]) await createTestUser(database, id);
}, 30_000);

beforeEach(async () => {
  discardFile.mockClear();
  await database.list.deleteMany();
  await database.friendship.deleteMany();
  listId = (await lists.createList("owner", details))!;
  await database.listMember.create({
    data: { listId, userId: "editor", role: "EDITOR", joinedAt: new Date("2026-02-01") },
  });
  await database.listMember.create({
    data: { listId, userId: "viewer", role: "VIEWER", joinedAt: new Date("2026-01-01") },
  });
});

const roles = async () => {
  const members = await database.listMember.findMany({ where: { listId } });
  return Object.fromEntries(members.map((member) => [member.userId, member.role]));
};

/** Every action, with who may do it. */
const ACTIONS: Record<string, { allowed: string[]; run: (me: string) => Promise<unknown> }> = {
  "read the list": {
    allowed: ["owner", "editor", "viewer"],
    run: async (me) => (await lists.getList(me, listId)) !== null,
  },
  "see that they are a member": {
    allowed: ["owner", "editor", "viewer"],
    run: (me) => lists.isMember(me, listId),
  },
  "add a title": {
    allowed: ["owner", "editor"],
    run: async (me) => (await lists.addTitle(me, listId, title)) === "added",
  },
  "remove a title": {
    allowed: ["owner", "editor"],
    run: async (me) => {
      await database.listItem.create({ data: { listId, ...title } });
      return lists.removeTitle(me, listId, title);
    },
  },
  "change the details": {
    allowed: ["owner"],
    run: (me) => lists.updateList(me, listId, { ...details, name: "Saturday" }),
  },
  "change the cover": {
    allowed: ["owner"],
    run: (me) => lists.setListCover(me, listId, "lists/new.webp"),
  },
  "change a role": {
    allowed: ["owner"],
    run: (me) => lists.setMemberRole(me, listId, "viewer", "EDITOR"),
  },
  "remove a member": {
    allowed: ["owner"],
    run: (me) => lists.removeMember(me, listId, "viewer"),
  },
  "create a link": {
    allowed: ["owner"],
    run: (me) => lists.createListInvite(me, listId, "EDITOR"),
  },
  "turn a link off": {
    allowed: ["owner"],
    run: async (me) => {
      await lists.createListInvite("owner", listId, "EDITOR");
      return lists.deleteListInvite(me, listId);
    },
  },
  "hand the list over": {
    allowed: ["owner"],
    run: (me) => lists.transferList(me, listId, me === "viewer" ? "editor" : "viewer"),
  },
  "delete the list": { allowed: ["owner"], run: (me) => lists.deleteList(me, listId) },
  "leave the list": {
    allowed: ["editor", "viewer"],
    run: (me) => lists.leaveList(me, listId),
  },
};

const cases = Object.entries(ACTIONS).flatMap(([action, { allowed, run }]) =>
  ["owner", "editor", "viewer", "stranger"].map((me) => ({
    me,
    action,
    run,
    can: allowed.includes(me),
  })),
);

it.each(cases)("$me can $action: $can", async ({ me, run, can }) => {
  expect(await run(me)).toBe(can);
});

it("gives a new list to its creator only", async () => {
  const id = (await lists.createList("stranger", details))!;
  expect(await lists.getList("stranger", id)).toMatchObject({ role: "OWNER", name: "Friday" });
  expect(await lists.getList("owner", id)).toBeNull();
});

it("remembers who added a title, and adds it once", async () => {
  await lists.addTitle("editor", listId, title);
  await lists.addTitle("owner", listId, title);
  const list = await lists.getList("viewer", listId);
  expect(list!.items).toMatchObject([{ ...title, addedById: "editor" }]);
});

it("stops at 200 titles", async () => {
  await database.listItem.createMany({
    data: Array.from({ length: 200 }, (_, id) => ({ listId, mediaType: "TV", tmdbId: id + 1 })),
  });
  expect(await lists.addTitle("owner", listId, title)).toBe("full");
});

it("offers only lists that can be edited", async () => {
  await lists.addTitle("owner", listId, title);
  const expected = [{ id: listId, name: "Friday", added: true }];
  expect(await lists.getListsForTitle("editor", title)).toEqual(expected);
  expect(await lists.getListsForTitle("viewer", title)).toEqual([]);
  expect(await lists.getListsForTitle("owner", { ...title, mediaType: "TV" })).toMatchObject([
    { added: false },
  ]);
});

describe("members", () => {
  it("can be added by the owner if they are friends", async () => {
    expect(await lists.addFriendToList("owner", listId, "stranger", "EDITOR")).toBe(false);
    await befriendInviter("stranger", "owner");
    await befriendInviter("stranger", "editor");
    expect(await lists.addFriendToList("editor", listId, "stranger", "EDITOR")).toBe(false);
    expect(await lists.addFriendToList("owner", listId, "stranger", "EDITOR")).toBe(true);
    expect(await roles()).toMatchObject({ stranger: "EDITOR" });
  });

  it("never include a second owner, nor lose the only one", async () => {
    expect(await lists.setMemberRole("owner", listId, "owner", "VIEWER")).toBe(false);
    expect(await lists.removeMember("owner", listId, "owner")).toBe(false);
    expect(await lists.transferList("owner", listId, "stranger")).toBe(false);
    expect(await lists.transferList("owner", listId, "owner")).toBe(false);
    expect(await roles()).toEqual({ owner: "OWNER", editor: "EDITOR", viewer: "VIEWER" });
    expect(await lists.transferList("owner", listId, "editor")).toBe(true);
    expect(await roles()).toEqual({ owner: "EDITOR", editor: "OWNER", viewer: "VIEWER" });
  });
});

describe("a link", () => {
  const code = async () => (await lists.getList("owner", listId))!.invite!.code;

  it("lets someone join with its role, and is only shown to the owner", async () => {
    await lists.createListInvite("owner", listId, "VIEWER");
    expect((await lists.getList("editor", listId))!.invite).toBeNull();
    expect(await lists.findListInvite(await code())).toMatchObject({ ownerId: "owner" });
    expect(await lists.joinList("stranger", await code())).toBe(true);
    expect(await roles()).toMatchObject({ stranger: "VIEWER" });
  });

  it("never changes the role of someone who is already there", async () => {
    await lists.createListInvite("owner", listId, "VIEWER");
    await lists.joinList("editor", await code());
    await lists.joinList("owner", await code());
    expect(await roles()).toEqual({ owner: "OWNER", editor: "EDITOR", viewer: "VIEWER" });
  });

  it("stops working when it is replaced, turned off or expired", async () => {
    await lists.createListInvite("owner", listId, "EDITOR");
    const first = await code();
    await lists.createListInvite("owner", listId, "EDITOR");
    const second = await code();
    expect(await lists.joinList("stranger", first)).toBe(false);
    await database.listInvite.updateMany({ data: { expiresAt: new Date(0) } });
    expect(await lists.joinList("stranger", second)).toBe(false);
    expect((await lists.getList("owner", listId))!.invite).toBeNull();
    await lists.deleteListInvite("owner", listId);
    expect(await database.listInvite.count()).toBe(0);
    expect(await lists.isMember("stranger", listId)).toBe(false);
  });
});

it("is new for a friend who was added, until they open it", async () => {
  await befriendInviter("stranger", "owner");
  await lists.addFriendToList("owner", listId, "stranger", "EDITOR");
  expect(await lists.countNewLists("stranger")).toBe(1);
  expect((await lists.getLists("stranger"))[0]!.isNew).toBe(true);
  expect((await lists.getList("stranger", listId))!.isNew).toBe(true);
  expect((await lists.getList("owner", listId))!.isNew).toBe(false);

  expect(await lists.markSeen("editor", listId)).toBe(false);
  expect(await lists.countNewLists("stranger")).toBe(1);
  expect(await lists.markSeen("stranger", listId)).toBe(true);
  expect(await lists.countNewLists("stranger")).toBe(0);

  await lists.addFriendToList("owner", listId, "stranger", "EDITOR");
  expect(await lists.countNewLists("stranger")).toBe(0);
});

it("is not new for someone who joined with a ticket or created it", async () => {
  await lists.createListInvite("owner", listId, "VIEWER");
  const { code } = (await lists.getList("owner", listId))!.invite!;
  await lists.joinList("stranger", code);
  expect(await lists.countNewLists("stranger")).toBe(0);
  expect(await lists.countNewLists("owner")).toBe(0);
});

it("deletes the old cover file when it is replaced or the list is deleted", async () => {
  await lists.setListCover("owner", listId, "lists/a.webp");
  await lists.setListCover("owner", listId, "lists/b.webp");
  expect(discardFile).toHaveBeenLastCalledWith("lists/a.webp");
  await lists.deleteList("editor", listId);
  expect(discardFile).toHaveBeenLastCalledWith("lists/a.webp");
  await lists.deleteList("owner", listId);
  expect(discardFile).toHaveBeenLastCalledWith("lists/b.webp");
});

describe("when the owner deletes their account", () => {
  it("goes to an editor before a viewer who joined earlier", async () => {
    await lists.handOverLists("owner");
    expect(await roles()).toMatchObject({ editor: "OWNER", viewer: "VIEWER" });
  });

  it("goes to a viewer if there is no editor", async () => {
    await lists.leaveList("editor", listId);
    await lists.handOverLists("owner");
    expect(await roles()).toMatchObject({ viewer: "OWNER" });
  });

  it("is deleted if nobody else is there, and other lists stay", async () => {
    const other = (await lists.createList("editor", details))!;
    await lists.leaveList("editor", listId);
    await lists.leaveList("viewer", listId);
    await lists.handOverLists("owner");
    expect(await database.list.findMany({ select: { id: true } })).toEqual([{ id: other }]);
  });
});
