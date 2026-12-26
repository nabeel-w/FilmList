import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: [".env.local", ".env"], quiet: true });

// Migrations take an advisory lock, which needs a direct connection rather than Neon's pooler.
const url = process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL?.replace("-pooler.", ".");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // `prisma generate` needs no database, so a missing URL is only an error for commands that connect.
  datasource: { url: url ?? "" },
});
