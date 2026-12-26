import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins";
import { headers } from "next/headers";
import { cache } from "react";
import { db } from "./db";
import { env } from "./env";
import { PASSWORD_MIN_LENGTH, USERNAME_MAX_LENGTH, USERNAME_MIN_LENGTH } from "./auth-rules";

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
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            await db().profile.create({ data: { userId: user.id } });
          },
        },
      },
    },
    plugins: [
      username({ minUsernameLength: USERNAME_MIN_LENGTH, maxUsernameLength: USERNAME_MAX_LENGTH }),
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
