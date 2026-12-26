import "server-only";
import { z } from "zod";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { decrypt, encrypt } from "./crypto";

/*
 * The owner's ChatGPT session. It is created, replaced and revoked by scripts/chatgpt.ts on the
 * owner's computer. The website can only use and renew it, and nothing here may be reachable from a
 * page or an action except through ask().
 *
 * See https://developers.openai.com/siwc/token-sharing-open-source
 */

export const TOKEN_URL = "https://auth.openai.com/api/accounts/oauth/token";
export const RESOURCE = "https://api.openai.com/v1";

const ID = "owner";
const TIMEOUT_MS = 10_000;
const RENEW_BEFORE_MS = 5 * 60_000;
const MINUTE = 60_000;

/** After these the session is over, and the owner has to connect again. */
const FINAL_ERRORS = new Set([
  "invalid_grant",
  "invalid_refresh_token",
  "token_expired",
  "refresh_token_expired",
  "refresh_token_invalidated",
  "refresh_token_reused",
  "invalid_client",
]);

const sessionSchema = z.object({
  clientId: z.string(),
  hostId: z.string(),
  subject: z.string(),
  accessToken: z.string(),
  refreshToken: z.string(),
  /** When the access token expires, in milliseconds. */
  expiresAt: z.number(),
});
export type Session = z.infer<typeof sessionSchema>;

export const tokenResponseSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  expires_in: z.number().positive(),
  scope: z.string().optional(),
  id_token: z.string().optional(),
});

function sessionKey(): string {
  const key = env().CHATGPT_SESSION_KEY;
  if (!key) throw new Error("CHATGPT_SESSION_KEY is not set");
  return key;
}

const seal = (session: Session) => encrypt(JSON.stringify(session), sessionKey());
const unseal = (secret: string) => sessionSchema.parse(JSON.parse(decrypt(secret, sessionKey())));

export async function saveSession(session: Session): Promise<void> {
  const values = { secret: seal(session), connected: true, problem: null, pausedUntil: null };
  await db().chatgptConnection.upsert({
    where: { id: ID },
    create: { id: ID, ...values },
    update: values,
  });
}

/** For the owner's script: the saved session, whatever its state. */
export async function readSession(): Promise<Session | null> {
  const row = await db().chatgptConnection.findUnique({ where: { id: ID } });
  return row && unseal(row.secret);
}

/** Forgets the tokens. Keeps the registration, which connecting again reuses. */
export async function forgetSession(session: Session): Promise<void> {
  const emptied = { ...session, accessToken: "", refreshToken: "", expiresAt: 0 };
  await db().chatgptConnection.update({
    where: { id: ID },
    data: { secret: seal(emptied), connected: false, problem: "revoked", pausedUntil: null },
  });
}

/** Contains nothing secret. */
export async function getConnectionStatus() {
  return db().chatgptConnection.findUnique({
    where: { id: ID },
    select: { connected: true, problem: true, pausedUntil: true, updatedAt: true },
  });
}

export async function isConnected(): Promise<boolean> {
  return Boolean(env().CHATGPT_SESSION_KEY) && Boolean((await getConnectionStatus())?.connected);
}

/** Stops all use for a while, for example when the plan's limit is reached. */
export async function pauseConnection(problem: string, minutes: number): Promise<void> {
  console.error(`ChatGPT paused for ${minutes} minutes: ${problem}`);
  await db().chatgptConnection.updateMany({
    where: { id: ID },
    data: { problem, pausedUntil: new Date(Date.now() + minutes * MINUTE) },
  });
}

/** Exchanges the refresh token. Returns the error's code if that fails. */
async function renew(session: Session): Promise<Session | string> {
  try {
    const response = await fetch(TOKEN_URL, {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "refresh_token",
        client_id: session.clientId,
        refresh_token: session.refreshToken,
        resource: RESOURCE,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok) return errorCode(body) ?? `status_${response.status}`;
    const tokens = tokenResponseSchema.parse(body);
    return {
      ...session,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt: Date.now() + tokens.expires_in * 1000,
    };
  } catch {
    return "unavailable";
  }
}

/** OpenAI sends { error: "code" } or { error: { code: "code" } }. Never returns free text. */
export function errorCode(body: unknown): string | null {
  const error = z
    .object({ error: z.union([z.string(), z.object({ code: z.string() })]) })
    .safeParse(body).data?.error;
  const code = typeof error === "object" ? error.code : error;
  return code && /^[a-z0-9_]{1,80}$/i.test(code) ? code : null;
}

/**
 * A valid access token, or null when there is no usable connection. The row stays locked while the
 * token is renewed: a refresh token works once, so two servers must not use it at the same time.
 */
export async function getAccessToken(): Promise<string | null> {
  if (!env().CHATGPT_SESSION_KEY) return null;
  return db().$transaction(
    async (transaction) => {
      await transaction.$queryRaw`SELECT 1 FROM "chatgpt_connection" WHERE "id" = ${ID} FOR UPDATE`;
      const row = await transaction.chatgptConnection.findUnique({ where: { id: ID } });
      if (!row?.connected || (row.pausedUntil && row.pausedUntil > new Date())) return null;
      const session = unseal(row.secret);
      if (session.expiresAt - RENEW_BEFORE_MS > Date.now()) return session.accessToken;

      const renewed = await renew(session);
      if (typeof renewed !== "string") {
        await transaction.chatgptConnection.update({
          where: { id: ID },
          data: { secret: seal(renewed), problem: null, pausedUntil: null },
        });
        return renewed.accessToken;
      }
      const isFinal = FINAL_ERRORS.has(renewed);
      console.error(
        isFinal
          ? `The ChatGPT session ended (${renewed}). Run "pnpm chatgpt connect" to connect again.`
          : `The ChatGPT session could not be renewed: ${renewed}`,
      );
      await transaction.chatgptConnection.update({
        where: { id: ID },
        data: isFinal
          ? { connected: false, problem: renewed }
          : { problem: renewed, pausedUntil: new Date(Date.now() + 10 * MINUTE) },
      });
      return null;
    },
    { maxWait: 5000, timeout: TIMEOUT_MS + 10_000 },
  );
}
