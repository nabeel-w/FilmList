import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@/lib/generated/prisma/client";
import { createTestDatabase, createTestUser } from "@/lib/testing/database";
import {
  acceptFriend,
  befriendInviter,
  countReceivedRequests,
  dropRequest,
  getConnections,
  getRelation,
  removeFriend,
  requestFriend,
} from "./store";

let database: PrismaClient;
vi.mock("@/lib/db", () => ({ db: () => database }));

// "Zoe" sorts before "ana" in the database, so both orders of a pair are covered.
const [ana, zoe, eve] = ["ana", "Zoe", "eve"];

beforeAll(async () => {
  database = await createTestDatabase();
  for (const id of [ana, zoe, eve]) await createTestUser(database, id);
}, 30_000);

beforeEach(async () => {
  await database.friendship.deleteMany();
});

const relations = async () => [await getRelation(ana, zoe), await getRelation(zoe, ana)];

describe.each([
  [ana, zoe],
  [zoe, ana],
])("when %s asks %s", (asker, asked) => {
  beforeEach(async () => {
    expect(await requestFriend(asker, asked)).toBe("sent");
  });

  it("is a request until it is accepted", async () => {
    expect(await getRelation(asked, asker)).toBe("received");
    expect(await countReceivedRequests(asked)).toBe(1);
    expect(await countReceivedRequests(asker)).toBe(0);
    expect(await acceptFriend(asked, asker)).toBe(true);
    expect(await relations()).toEqual(["friends", "friends"]);
    expect(await countReceivedRequests(asked)).toBe(0);
  });

  it("cannot be accepted by the asker, even by asking again", async () => {
    expect(await acceptFriend(asker, asked)).toBe(false);
    expect(await requestFriend(asker, asked)).toBe("sent");
  });

  it("becomes a friendship when the other person asks too", async () => {
    expect(await requestFriend(asked, asker)).toBe("friends");
  });

  it.each([
    ["declined", asked, asker],
    ["taken back", asker, asked],
  ])("can be %s", async (_, me, other) => {
    expect(await dropRequest(me, other)).toBe(true);
    expect(await relations()).toEqual(["none", "none"]);
  });

  it("cannot be ended as if it were a friendship", async () => {
    expect(await removeFriend(asked, asker)).toBe(false);
  });

  it("cannot be changed by someone else", async () => {
    expect(await acceptFriend(eve, asker)).toBe(false);
    expect(await dropRequest(eve, asker)).toBe(false);
    expect(await dropRequest(eve, asked)).toBe(false);
    expect(await getRelation(asked, asker)).toBe("received");
  });

  it("can be ended by either person once they are friends", async () => {
    await acceptFriend(asked, asker);
    expect(await dropRequest(asker, asked)).toBe(false);
    expect(await removeFriend(eve, asker)).toBe(false);
    expect(await removeFriend(asker, asked)).toBe(true);
    expect(await relations()).toEqual(["none", "none"]);
  });
});

it("makes friends when both ask at the same time", async () => {
  await Promise.all([requestFriend(ana, zoe), requestFriend(zoe, ana)]);
  expect(await relations()).toEqual(["friends", "friends"]);
});

it("ignores requests to oneself", async () => {
  expect(await requestFriend(ana, ana)).toBe("none");
  await befriendInviter(ana, ana);
  expect(await database.friendship.count()).toBe(0);
});

describe("befriendInviter", () => {
  it.each([
    ["strangers", async () => {}],
    ["an open request from the inviter", async () => void (await requestFriend(zoe, ana))],
    ["an open request to the inviter", async () => void (await requestFriend(ana, zoe))],
    ["friends", async () => befriendInviter(ana, zoe)],
  ])("ends in a friendship for %s", async (_, prepare) => {
    await prepare();
    await befriendInviter(ana, zoe);
    expect(await relations()).toEqual(["friends", "friends"]);
  });
});

it("sorts connections by kind", async () => {
  await requestFriend(ana, zoe);
  await requestFriend(eve, ana);
  expect(await getConnections(ana)).toEqual({ friends: [], received: [eve], sent: [zoe] });
  await acceptFriend(ana, eve);
  expect(await getConnections(eve)).toEqual({ friends: [ana], received: [], sent: [] });
});
