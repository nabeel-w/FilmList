import "server-only";
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  API_READ_ACCESS_TOKEN: z.string().min(1),
  /** Only changed by the browser tests. */
  TMDB_API_URL: z.url().default("https://api.themoviedb.org/3"),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  // Google sign-in is offered only when both are set.
  GOOGLE_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  // Suggestions picked by ChatGPT need this key and a session from scripts/chatgpt.ts.
  CHATGPT_SESSION_KEY: z.string().optional(),
  CHATGPT_MODEL: z.string().min(1).default("gpt-6-luna"),
});

export type Env = z.infer<typeof schema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = schema.safeParse(source);
  if (result.success) return result.data;
  // Names only: values may be secrets.
  const names = [...new Set(result.error.issues.map((issue) => issue.path.join(".")))];
  throw new Error(
    `Missing or invalid environment variables: ${names.join(", ")}. See .env.example.`,
  );
}

let cached: Env | undefined;

/** Read lazily so that builds and tests do not need production secrets. */
export function env(): Env {
  return (cached ??= parseEnv(process.env));
}
