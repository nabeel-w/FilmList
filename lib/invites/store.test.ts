import { afterEach, beforeAll, expect, it, vi } from "vitest";
import type { PrismaClient } from "@/lib/generated/prisma/client";
import { createTestDatabase, createTestUser } from "@/lib/testing/database";
import { createInvite, deleteInvite, findInvite, getInvite } from "./store";

let database: PrismaClient;
vi.mock("@/lib/db", () => ({ db: () => database }));

beforeAll(async () => {
  database = await createTestDatabase();
  await createTestUser(database, "ana");
}, 30_000);
afterEach(() => vi.useRealTimers());

it("finds a link until it is replaced", async () => {
  const first = await createInvite("ana");
  expect(await findInvite(first.code)).toMatchObject({ inviterId: "ana" });
  const second = await createInvite("ana");
  expect(await findInvite(first.code)).toBeNull();
  expect(await getInvite("ana")).toMatchObject({ code: second.code });
});

it("stops working when it is turned off", async () => {
  const { code } = await createInvite("ana");
  await deleteInvite("ana");
  expect(await findInvite(code)).toBeNull();
  expect(await getInvite("ana")).toBeNull();
});

it("stops working after seven days", async () => {
  const { code } = await createInvite("ana");
  vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 8 * 86_400_000 });
  expect(await findInvite(code)).toBeNull();
  expect(await getInvite("ana")).toBeNull();
});
