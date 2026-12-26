import { randomBytes } from "node:crypto";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import type { PrismaClient } from "@/lib/generated/prisma/client";
import { createTestDatabase } from "@/lib/testing/database";
import { ask, readAnswer } from "./ask";
import { decrypt, encrypt } from "./crypto";
import {
  forgetSession,
  getAccessToken,
  getConnectionStatus,
  isConnected,
  readSession,
  saveSession,
  type Session,
} from "./session";

const environment = vi.hoisted(() => ({ CHATGPT_SESSION_KEY: "", CHATGPT_MODEL: "small-model" }));
let database: PrismaClient;
vi.mock("@/lib/db", () => ({ db: () => database }));
vi.mock("@/lib/env", () => ({ env: () => environment }));

const KEY = randomBytes(32).toString("base64");
const session = (expiresIn: number): Session => ({
  clientId: "oaiapp_1",
  hostId: "urn:uuid:1",
  subject: "owner",
  accessToken: "old-access",
  refreshToken: "old-refresh",
  expiresAt: Date.now() + expiresIn,
});
const HOUR = 3_600_000;

const fetchMock = vi.fn<typeof fetch>();
const json = (body: unknown, status = 200) => Response.json(body, { status });
const renewed = () =>
  json({ access_token: "new-access", refresh_token: "new-refresh", expires_in: 3600 });

beforeAll(async () => {
  database = await createTestDatabase();
}, 30_000);

beforeEach(async () => {
  environment.CHATGPT_SESSION_KEY = KEY;
  await database.chatgptConnection.deleteMany();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("encryption", () => {
  it("round-trips, and never gives the same text twice", () => {
    const sealed = encrypt("secret", KEY);
    expect(decrypt(sealed, KEY)).toBe("secret");
    expect(sealed).not.toContain("secret");
    expect(encrypt("secret", KEY)).not.toBe(sealed);
  });

  it("refuses another key and a changed text", () => {
    const sealed = encrypt("secret", KEY);
    expect(() => decrypt(sealed, randomBytes(32).toString("base64"))).toThrow();
    const parts = sealed.split(".");
    parts[3] = Buffer.from("public").toString("base64url");
    expect(() => decrypt(parts.join("."), KEY)).toThrow();
    expect(() => decrypt("v0.a.b.c", KEY)).toThrow();
    expect(() => encrypt("secret", "short")).toThrow(/32 bytes/);
  });
});

describe("the session", () => {
  it("is stored without anything readable", async () => {
    await saveSession(session(HOUR));
    const row = JSON.stringify(await database.chatgptConnection.findMany());
    for (const secret of ["old-access", "old-refresh", "oaiapp_1"])
      expect(row).not.toContain(secret);
    expect(await getAccessToken()).toBe("old-access");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("is off without a key or a connection", async () => {
    expect([await isConnected(), await getAccessToken()]).toEqual([false, null]);
    await saveSession(session(HOUR));
    expect(await isConnected()).toBe(true);
    environment.CHATGPT_SESSION_KEY = "";
    expect([await isConnected(), await getAccessToken()]).toEqual([false, null]);
  });

  it("is renewed once, also when several requests need it", async () => {
    await saveSession(session(1000));
    fetchMock.mockImplementation(async () => renewed());
    const tokens = await Promise.all([getAccessToken(), getAccessToken(), getAccessToken()]);
    expect(tokens).toEqual(["new-access", "new-access", "new-access"]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = fetchMock.mock.calls[0]![1]!.body as URLSearchParams;
    expect(body.get("refresh_token")).toBe("old-refresh");
    expect((await readSession())!.refreshToken).toBe("new-refresh");
  });

  it("ends when OpenAI says so, and tells the owner", async () => {
    await saveSession(session(1000));
    fetchMock.mockResolvedValue(json({ error: "refresh_token_expired" }, 400));
    expect(await getAccessToken()).toBeNull();
    expect(await getAccessToken()).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await getConnectionStatus()).toMatchObject({
      connected: false,
      problem: "refresh_token_expired",
    });
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining("pnpm chatgpt connect"));
  });

  it("survives a short outage", async () => {
    await saveSession(session(1000));
    fetchMock.mockRejectedValueOnce(new Error("offline"));
    expect(await getAccessToken()).toBeNull();
    expect(await isConnected()).toBe(true);
    await database.chatgptConnection.updateMany({ data: { pausedUntil: new Date(0) } });
    fetchMock.mockResolvedValueOnce(renewed());
    expect(await getAccessToken()).toBe("new-access");
  });

  it("forgets the tokens when it is revoked", async () => {
    await saveSession(session(HOUR));
    await forgetSession((await readSession())!);
    expect(await getAccessToken()).toBeNull();
    expect(await readSession()).toMatchObject({ accessToken: "", refreshToken: "" });
  });
});

const stream = (...events: object[]) =>
  new Response(events.map((event) => `event: x\ndata: ${JSON.stringify(event)}\n\n`).join(""))
    .body!;
const delta = (text: string) => ({ type: "response.output_text.delta", delta: text });

describe("an answer", () => {
  it("is put together from its parts, also when they are cut anywhere", async () => {
    const bytes = new TextEncoder().encode(
      `data: ${JSON.stringify(delta("Amé"))}\n\ndata: ${JSON.stringify({ type: "response.created" })}\n\ndata: ${JSON.stringify(delta("lie"))}\n\ndata: {"type":"response.completed"}\n\n`,
    );
    const single = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const byte of bytes) controller.enqueue(new Uint8Array([byte]));
        controller.close();
      },
    });
    expect(await readAnswer(single)).toBe("Amélie");
  });

  it.each([
    [[delta("half")], "stream_interrupted"],
    [[delta("half"), { type: "response.incomplete" }], "response_incomplete"],
    [[{ type: "response.failed", response: { error: { code: "server_error" } } }], "server_error"],
  ])("is refused unless it is complete", async (events, code) => {
    await expect(readAnswer(stream(...events))).rejects.toThrow(code);
  });
});

describe("asking", () => {
  const schema = z.object({ ok: z.boolean() });
  const question = { accessToken: "token", instructions: "Be nice", input: "Hello", schema };

  beforeEach(() => saveSession(session(HOUR)));

  it("sends one request that is not stored, to the small model", async () => {
    fetchMock.mockResolvedValue(
      new Response(stream(delta('{"ok":true}'), { type: "response.completed" })),
    );
    expect(await ask(question)).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.openai.com/v1/responses");
    expect(JSON.parse(init!.body as string)).toMatchObject({
      model: "small-model",
      store: false,
      stream: true,
    });
  });

  it("pauses for a day when the plan's limit is reached", async () => {
    fetchMock.mockResolvedValue(
      json({ error: { code: "subscription_sharing_usage_limit_exceeded" } }, 429),
    );
    expect(await ask(question)).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const { pausedUntil } = (await getConnectionStatus())!;
    expect(pausedUntil!.getTime()).toBeGreaterThan(Date.now() + 23 * HOUR);
    expect(await getAccessToken()).toBeNull();
  });

  it("never logs or stores an answer or a token when something is wrong", async () => {
    fetchMock.mockResolvedValue(
      new Response(stream(delta("private words"), { type: "response.completed" })),
    );
    expect(await ask(question)).toBeNull();
    const logged = JSON.stringify(vi.mocked(console.error).mock.calls);
    expect(logged + JSON.stringify(await getConnectionStatus())).not.toMatch(/private|token"/);
  });
});
