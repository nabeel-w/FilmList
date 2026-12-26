import { spawn } from "node:child_process";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { createInterface } from "node:readline/promises";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { z } from "zod";
import {
  forgetSession,
  getAccessToken,
  getConnectionStatus,
  readSession,
  RESOURCE,
  saveSession,
  TOKEN_URL,
  tokenResponseSchema,
} from "@/lib/chatgpt/session";
import { env } from "@/lib/env";

/*
 * Connects the owner's ChatGPT plan to FilmList. Runs only on the owner's computer, and is the only
 * way to create, replace or revoke the session. It never prints a token.
 *
 *   pnpm chatgpt connect | status | check | revoke
 *
 * The steps follow https://developers.openai.com/siwc/token-sharing-open-source/sign-in
 */

const ISSUER = "https://auth.openai.com";
const AUTHORIZE_URL = `${ISSUER}/api/accounts/authorize`;
const REVOKE_URL = `${ISSUER}/api/accounts/oauth/revoke`;
const PORT = 47813;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/auth/callback`;
const PLAN_SCOPE = "chatgpt.tokens.use.direct";
const SCOPES = `openid profile email offline_access resource.invoke ${PLAN_SCOPE}`;
const WAIT_MS = 5 * 60_000;

class Stop extends Error {}

async function confirm(question: string): Promise<boolean> {
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await prompt.question(`${question} [y/N] `);
  prompt.close();
  return answer.trim().toLowerCase() === "y";
}

function openBrowser(url: string) {
  const [command, args] =
    process.platform === "win32"
      ? ["rundll32", ["url.dll,FileProtocolHandler", url]]
      : [process.platform === "darwin" ? "open" : "xdg-open", [url]];
  const child = spawn(command as string, args as string[], { stdio: "ignore", detached: true });
  child.on("error", () => undefined); // the address is printed as well
  child.unref();
}

/** Starts listening for the browser to come back from OpenAI. Resolves with what it brings. */
async function listenForCallback(state: string): Promise<{ result: Promise<URLSearchParams> }> {
  const { promise: result, resolve, reject } = Promise.withResolvers<URLSearchParams>();
  const server = createServer((request, response) => {
    const url = new URL(request.url ?? "/", REDIRECT_URI);
    // Anything without the right state did not come from this attempt.
    if (url.pathname !== "/auth/callback" || url.searchParams.get("state") !== state) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", Connection: "close" });
    response.end("Done. You can close this tab and go back to the terminal.");
    server.close();
    resolve(url.searchParams);
  });
  await new Promise<void>((ready, fail) => {
    server.once("error", () => fail(new Stop(`Port ${PORT} is already in use.`)));
    server.listen(PORT, "127.0.0.1", ready);
  });
  setTimeout(() => {
    server.close();
    reject(new Stop("Nothing came back within 5 minutes."));
  }, WAIT_MS).unref();
  return { result };
}

async function connect() {
  const host = new URL(env().DATABASE_URL).host;
  if (!(await confirm(`The session will be saved in the database at ${host}. Continue?`))) return;

  const previous = await readSession();
  const hostId = previous?.hostId ?? `urn:uuid:${randomUUID()}`;
  const [state, nonce, verifier] = Array.from({ length: 3 }, () =>
    randomBytes(32).toString("base64url"),
  ) as [string, string, string];
  const url = new URL(AUTHORIZE_URL);
  url.search = new URLSearchParams({
    ...(previous
      ? { client_id: previous.clientId }
      : { client_id: "dynamic_agent_client", agent_name_hint: "FilmList" }),
    ext_agent_host_id: hostId,
    response_type: "code",
    redirect_uri: REDIRECT_URI,
    scope: SCOPES,
    resource: RESOURCE,
    state,
    nonce,
    code_challenge_method: "S256",
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
  }).toString();

  const callback = await listenForCallback(state);
  console.log(
    `\nApprove FilmList in your browser. If it did not open, use this address:\n\n${url}\n`,
  );
  openBrowser(url.toString());
  const result = await callback.result;
  if (result.has("error")) throw new Stop("OpenAI did not approve it. Nothing was saved.");

  const code = result.get("code");
  const clientId = result.get("client_id") ?? previous?.clientId;
  if (!code || !clientId) throw new Stop("The answer from OpenAI was incomplete.");
  if (previous && clientId !== previous.clientId) {
    throw new Stop("OpenAI answered for another registration. Nothing was saved.");
  }

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: clientId,
      code,
      code_verifier: verifier,
      redirect_uri: REDIRECT_URI,
      resource: RESOURCE,
    }),
  });
  const tokens = tokenResponseSchema.safeParse(await response.json().catch(() => null)).data;
  if (!response.ok || !tokens?.id_token) {
    throw new Stop(`OpenAI refused to start the session (status ${response.status}).`);
  }
  const { payload } = await jwtVerify(
    tokens.id_token,
    createRemoteJWKSet(new URL(`${ISSUER}/.well-known/jwks.json`)),
    { issuer: ISSUER, audience: clientId },
  );
  if (payload.nonce !== nonce || !payload.sub)
    throw new Stop("The answer was not for this attempt.");
  if (previous && payload.sub !== previous.subject) {
    throw new Stop("That is a different ChatGPT account. Run “pnpm chatgpt revoke” first.");
  }
  if (!tokens.scope?.split(" ").includes(PLAN_SCOPE)) {
    throw new Stop("Using your ChatGPT plan was not approved, so nothing was saved.");
  }
  await saveSession({
    clientId,
    hostId,
    subject: payload.sub,
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: Date.now() + tokens.expires_in * 1000,
  });
  console.log("Connected. The session is saved, encrypted.");
  await check();
}

/** Asks which models the plan offers. This does not use up any of it. */
async function check() {
  const token = await getAccessToken();
  if (!token) {
    await status();
    throw new Stop("There is no working session.");
  }
  const response = await fetch(`${RESOURCE}/models`, {
    headers: { authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Stop(`OpenAI did not accept the session (${response.status}).`);
  const { models } = z
    .object({ models: z.array(z.object({ slug: z.string() })) })
    .parse(await response.json());
  const model = env().CHATGPT_MODEL;
  const available = models.map(({ slug }) => slug);
  if (available.includes(model)) console.log(`The session works, and your plan has ${model}.`);
  else {
    throw new Stop(
      `The session works, but your plan does not list ${model}. Set CHATGPT_MODEL to one of: ${available.join(", ")}`,
    );
  }
}

async function status() {
  const connection = await getConnectionStatus();
  if (!connection) return console.log("ChatGPT has never been connected.");
  console.log(connection.connected ? "Connected." : "Not connected.");
  console.log(`Last change: ${connection.updatedAt.toLocaleString()}`);
  if (connection.problem) console.log(`Last problem: ${connection.problem}`);
  if (connection.pausedUntil && connection.pausedUntil > new Date()) {
    console.log(`Paused until ${connection.pausedUntil.toLocaleString()}`);
  }
}

async function revoke() {
  const session = await readSession();
  if (!session) return console.log("There is nothing to revoke.");
  if (!(await confirm("End the session and stop all use of your ChatGPT plan?"))) return;
  const confirmed =
    !session.refreshToken ||
    (await fetch(REVOKE_URL, {
      method: "POST",
      body: new URLSearchParams({
        token: session.refreshToken,
        token_type_hint: "refresh_token",
        client_id: session.clientId,
      }),
    }).then(
      (response) => response.ok,
      () => false,
    ));
  await forgetSession(session);
  console.log("FilmList has forgotten the session.");
  if (!confirmed) {
    console.log("OpenAI did not confirm it. Also disconnect FilmList in ChatGPT, under Settings.");
  }
}

const COMMANDS: Record<string, () => Promise<void>> = { connect, status, check, revoke };

async function main() {
  const command = COMMANDS[process.argv[2] ?? ""];
  if (!command) throw new Stop("Usage: pnpm chatgpt connect | status | check | revoke");
  await command();
}

main()
  .catch((error: unknown) => {
    // Other errors could contain what was sent, so only their kind is shown.
    const kind = error instanceof Error ? error.name : "unknown error";
    console.error(error instanceof Stop ? error.message : `That did not work (${kind}).`);
    process.exitCode = 1;
  })
  .finally(() => process.exit());
