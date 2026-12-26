import "server-only";
import { z } from "zod";
import { env } from "@/lib/env";
import { errorCode, pauseConnection, RESOURCE } from "./session";

const TIMEOUT_MS = 90_000;
const DAY = 24 * 60;

/** These will not get better within the hour. */
const PAUSE_A_DAY = new Set([
  "subscription_sharing_usage_limit_exceeded",
  "subscription_sharing_user_not_eligible",
  "subscription_sharing_route_not_supported",
  "subscription_sharing_unsupported_capability",
  "chatpass_v2_scope_not_authorized",
  "chatpass_v2_invalid_authorization_context",
]);

const eventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("response.output_text.delta"), delta: z.string() }),
  z.object({ type: z.literal("response.completed") }),
  z.object({ type: z.literal("response.incomplete") }),
  z.object({ type: z.literal("response.failed"), response: z.unknown() }),
  z.object({ type: z.literal("error") }),
]);

/** The text of a streamed answer. Throws the error's code unless the answer is complete. */
export async function readAnswer(body: ReadableStream<Uint8Array>): Promise<string> {
  const decoder = new TextDecoder();
  let buffer = "";
  let answer = "";
  for await (const chunk of body) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      let data: unknown;
      try {
        data = JSON.parse(line.slice(5));
      } catch {
        continue; // such as "[DONE]"
      }
      const event = eventSchema.safeParse(data).data;
      if (!event) continue; // a kind of event that does not matter here
      if (event.type === "response.output_text.delta") answer += event.delta;
      else if (event.type === "response.completed") return answer;
      else if (event.type === "response.failed") {
        throw new Error(errorCode(event.response) ?? "response_failed");
      } else throw new Error(event.type === "error" ? "stream_error" : "response_incomplete");
    }
  }
  throw new Error("stream_interrupted");
}

interface Question<Schema extends z.ZodType> {
  accessToken: string;
  instructions: string;
  input: string;
  /** What the answer must look like. */
  schema: Schema;
}

/** One request to the model, without retries. After a failure everything pauses for a while. */
export async function ask<Schema extends z.ZodType>({
  accessToken,
  instructions,
  input,
  schema,
}: Question<Schema>): Promise<z.output<Schema> | null> {
  try {
    const response = await fetch(`${RESOURCE}/responses`, {
      method: "POST",
      headers: { authorization: `Bearer ${accessToken}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: env().CHATGPT_MODEL,
        reasoning: { effort: "low" },
        instructions,
        input: [{ role: "user", content: input }],
        text: {
          format: {
            type: "json_schema",
            name: "answer",
            strict: true,
            schema: z.toJSONSchema(schema),
          },
        },
        store: false,
        stream: true,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok || !response.body) {
      const body: unknown = await response.json().catch(() => null);
      throw new Error(errorCode(body) ?? `status_${response.status}`);
    }
    return schema.parse(JSON.parse(await readAnswer(response.body)));
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    // Only codes are kept. Other messages could quote what was sent.
    const problem = /^[a-z0-9_]{1,80}$/.test(message) ? message : "unexpected_answer";
    await pauseConnection(problem, PAUSE_A_DAY.has(problem) ? DAY : 60);
    return null;
  }
}
