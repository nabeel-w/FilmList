import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import type { PrismaClient } from "@/lib/generated/prisma/client";
import type { Visibility } from "@/lib/generated/prisma/enums";
import { createTestDatabase, createTestUser } from "@/lib/testing/database";
import { getFriendActivity } from "./activity";
import { befriendInviter, removeFriend, requestFriend } from "./store";

let database: PrismaClient;
vi.mock("@/lib/db", () => ({ db: () => database }));

beforeAll(async () => {
  database = await createTestDatabase();
  for (const id of ["me", "ana", "ben", "stranger"]) await createTestUser(database, id);
}, 30_000);

const setVisibility = (userId: string, watchlistVisibility: Visibility) =>
  database.profile.upsert({
    where: { userId },
    create: { userId, watchlistVisibility },
    update: { watchlistVisibility },
  });

const save = (userId: string, tmdbId: number, daysAgo = 0) =>
  database.watchlistItem.create({
    data: {
      userId,
      tmdbId,
      mediaType: "MOVIE",
      updatedAt: new Date(Date.now() - daysAgo * 86_400_000 - tmdbId * 1000),
    },
  });

const seen = async () => (await getFriendActivity("me")).map((item) => item.tmdbId);

beforeEach(async () => {
  await database.watchlistItem.deleteMany();
  await database.friendship.deleteMany();
  await database.profile.deleteMany();
  for (const id of ["me", "ana", "ben", "stranger"]) await setVisibility(id, "PUBLIC");
  await befriendInviter("me", "ana");
  await befriendInviter("ben", "me");
});

it("shows what friends saved, newest first, but not my own titles or a stranger's", async () => {
  await save("ana", 2);
  await save("ben", 1);
  await save("me", 3);
  await save("stranger", 4);
  expect(await seen()).toEqual([1, 2]);
});

it("shows nothing from a private watchlist, also when it was public before", async () => {
  await save("ana", 1);
  expect(await seen()).toEqual([1]);
  await setVisibility("ana", "PRIVATE");
  expect(await seen()).toEqual([]);
});

it("treats someone who never opened their settings as private", async () => {
  await save("ana", 1);
  await database.profile.delete({ where: { userId: "ana" } });
  expect(await seen()).toEqual([]);
});

it("needs an accepted friendship", async () => {
  await requestFriend("stranger", "me");
  await save("stranger", 1);
  await save("ana", 2);
  await removeFriend("me", "ana");
  expect(await seen()).toEqual([]);
});

it("leaves out what is old, and limits one busy friend", async () => {
  await save("ben", 50, 5);
  await save("ben", 51, 40);
  for (const id of [1, 2, 3, 4, 5, 6]) await save("ana", id);
  expect(await seen()).toEqual([1, 2, 3, 4, 50]);
});
