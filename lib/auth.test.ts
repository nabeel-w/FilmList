import { beforeAll, expect, it, vi } from "vitest";
import type { PrismaClient } from "@/lib/generated/prisma/client";
import { createTestDatabase, createTestUser } from "@/lib/testing/database";
import { auth } from "./auth";

let database: PrismaClient;
vi.mock("@/lib/db", () => ({ db: () => database }));
vi.mock("@/lib/env", () => ({
  env: () => ({
    BETTER_AUTH_SECRET: "only-for-this-test-0123456789abcdef",
    BETTER_AUTH_URL: "http://localhost:3000",
  }),
}));

beforeAll(async () => {
  database = await createTestDatabase();
  await createTestUser(database, "ana");
}, 30_000);

it("never saves the tokens that Google issues, as the privacy policy promises", async () => {
  const { internalAdapter } = await auth().$context;
  const tokens = {
    accessToken: "access",
    refreshToken: "refresh",
    idToken: "id",
    accessTokenExpiresAt: new Date(),
  };
  const nothing = {
    accessToken: null,
    refreshToken: null,
    idToken: null,
    accessTokenExpiresAt: null,
  };

  const { id } = await internalAdapter.createAccount({
    userId: "ana",
    providerId: "google",
    accountId: "123",
    ...tokens,
  });
  const saved = () => database.account.findUniqueOrThrow({ where: { id } });
  expect(await saved()).toMatchObject({ providerId: "google", accountId: "123", ...nothing });

  await internalAdapter.updateAccount(id, { scope: "openid", ...tokens });
  expect(await saved()).toMatchObject({ scope: "openid", ...nothing });
});
