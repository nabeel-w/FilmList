import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins";
import { headers } from "next/headers";
import { cache } from "react";
import { db } from "./db";
import { env } from "./env";
import {
  NAME_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  usernameProblem,
} from "./auth-rules";
import { handOverLists } from "./lists/store";
import { deleteFile } from "./storage";

/**
 * Google is only asked who someone is, once per sign-in. Its tokens are not needed after that, so they
 * are never saved. The privacy policy promises this.
 */
const withoutTokens = async <Account extends object>(account: Account) => ({
  data: {
    ...account,
    accessToken: null,
    refreshToken: null,
    idToken: null,
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
  },
});

function createAuth() {
  const { BETTER_AUTH_SECRET, BETTER_AUTH_URL, GOOGLE_ID, GOOGLE_CLIENT_SECRET } = env();

  return betterAuth({
    secret: BETTER_AUTH_SECRET,
    baseURL: BETTER_AUTH_URL,
    database: prismaAdapter(db(), { provider: "postgresql" }),
    // Passwords are hashed with scrypt, Better Auth's default.
    emailAndPassword: { enabled: true, minPasswordLength: PASSWORD_MIN_LENGTH },
    socialProviders:
      GOOGLE_ID && GOOGLE_CLIENT_SECRET
        ? { google: { clientId: GOOGLE_ID, clientSecret: GOOGLE_CLIENT_SECRET } }
        : {},
    account: {
      // Email addresses are not verified yet. Linking by email would let someone register another
      // person's address first and then share the account once its real owner signs in with Google.
      accountLinking: { enabled: false },
    },
    // Memory storage would give every serverless instance its own counter.
    rateLimit: { enabled: true, storage: "database" },
    // Profiles are changed through lib/profile/actions.ts, which checks every field.
    disabledPaths: ["/update-user"],
    user: {
      deleteUser: {
        enabled: true,
        // First, so that a failure stops the deletion and leaves no file behind.
        beforeDelete: async ({ id }) => {
          await handOverLists(id);
          const profile = await db().profile.findUnique({ where: { userId: id } });
          if (profile?.avatarPath) await deleteFile(profile.avatarPath);
        },
      },
    },
    databaseHooks: {
      account: { create: { before: withoutTokens }, update: { before: withoutTokens } },
      user: {
        create: {
          before: async (user) => ({
            data: { ...user, name: user.name.trim().slice(0, NAME_MAX_LENGTH) },
          }),
          after: async (user) => {
            await db().profile.create({ data: { userId: user.id } });
          },
        },
      },
    },
    plugins: [
      username({
        minUsernameLength: USERNAME_MIN_LENGTH,
        maxUsernameLength: USERNAME_MAX_LENGTH,
        usernameValidator: (value) => usernameProblem(value) === null,
      }),
      nextCookies(), // must stay last
    ],
  });
}

let cached: ReturnType<typeof createAuth> | undefined;

/** Created on first use so that builds do not need secrets. */
export function auth() {
  return (cached ??= createAuth());
}

/** The signed-in user, or null. Runs at most once per request. */
export const getCurrentUser = cache(async () => {
  const requestHeaders = await headers(); // first, so prerendering stops before auth needs secrets
  const session = await auth().api.getSession({ headers: requestHeaders });
  return session?.user ?? null;
});
