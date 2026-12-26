import "server-only";
import type { z } from "zod";
import { env } from "@/lib/env";

const BASE_URL = "https://api.themoviedb.org/3";
const TIMEOUT_MS = 8000;

export class TmdbError extends Error {
  constructor(
    readonly reason: "not-found" | "rate-limited" | "unavailable" | "unexpected-response",
    detail: string,
  ) {
    super(`TMDB ${reason}: ${detail}`);
    this.name = "TmdbError";
  }
}

type Params = Record<string, string | number | undefined>;

/** The only place that sends the TMDB token. */
export async function tmdbGet<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  params: Params = {},
): Promise<z.output<Schema>> {
  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set("language", "en-US");
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined) url.searchParams.set(name, String(value));
  }

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        accept: "application/json",
        authorization: `Bearer ${env().API_READ_ACCESS_TOKEN}`,
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new TmdbError("unavailable", error instanceof Error ? error.name : "network error");
  }

  if (response.status === 404) throw new TmdbError("not-found", path);
  if (response.status === 429) throw new TmdbError("rate-limited", path);
  if (!response.ok) throw new TmdbError("unavailable", `${response.status} for ${path}`);

  const parsed = schema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join(".")).slice(0, 5);
    throw new TmdbError("unexpected-response", `${path} (${fields.join(", ")})`);
  }
  return parsed.data;
}
