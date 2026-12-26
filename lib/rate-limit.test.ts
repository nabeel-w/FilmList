import { afterEach, beforeAll, expect, it, vi } from "vitest";
import type { PrismaClient } from "@/lib/generated/prisma/client";
import { createTestDatabase } from "@/lib/testing/database";
import { countAttempt, isOverLimit } from "./rate-limit";

let database: PrismaClient;
vi.mock("@/lib/db", () => ({ db: () => database }));

const limit = { action: "test", max: 2, minutes: 10 };

beforeAll(async () => {
  database = await createTestDatabase();
}, 30_000);
afterEach(() => vi.useRealTimers());

it("limits one person without affecting others, until the time is over", async () => {
  expect(await countAttempt(limit, "ana")).toBe(true);
  expect(await isOverLimit(limit, "ana")).toBe(false);
  expect(await countAttempt(limit, "ana")).toBe(true);
  expect(await isOverLimit(limit, "ana")).toBe(true);
  expect(await countAttempt(limit, "ana")).toBe(false);
  expect(await countAttempt(limit, "bo")).toBe(true);

  vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 11 * 60_000 });
  expect(await isOverLimit(limit, "ana")).toBe(false);
  expect(await countAttempt(limit, "ana")).toBe(true);
  expect(await database.actionLimit.count()).toBe(1); // the expired row of "bo" is gone
});
