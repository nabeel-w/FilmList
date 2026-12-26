import { defineConfig, devices } from "@playwright/test";

const APP = "http://localhost:3200";
const TMDB_PORT = 3201;

/** Never read from .env.local, which may hold the address of a real database. */
const database =
  process.env.E2E_DATABASE_URL ?? "postgresql://postgres:dev-only@localhost:5433/postgres";
if (!["localhost", "127.0.0.1"].includes(new URL(database).hostname)) {
  throw new Error("The browser tests create accounts, so they only run on a local database.");
}

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: APP, channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: [
    {
      command: "node e2e/tmdb.ts",
      url: `http://127.0.0.1:${TMDB_PORT}/3/movie/1`,
      env: { PORT: `${TMDB_PORT}` },
    },
    {
      command: "pnpm db:deploy && pnpm start -p 3200",
      url: APP,
      env: {
        DATABASE_URL: database,
        DIRECT_DATABASE_URL: database,
        TMDB_API_URL: `http://127.0.0.1:${TMDB_PORT}/3`,
        API_READ_ACCESS_TOKEN: "unused",
        BETTER_AUTH_SECRET: "only-for-tests-on-a-throwaway-database",
        BETTER_AUTH_URL: APP,
        // Empty, so that values from .env.local are not used.
        GOOGLE_ID: "",
        GOOGLE_CLIENT_SECRET: "",
        BLOB_READ_WRITE_TOKEN: "",
        CHATGPT_SESSION_KEY: "",
      },
    },
  ],
});
