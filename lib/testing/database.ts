import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { PrismaPGlite } from "pglite-prisma-adapter";
import { PrismaClient } from "@/lib/generated/prisma/client";

const MIGRATIONS = join(process.cwd(), "prisma/migrations");

/** An empty Postgres in memory with every migration applied, so tests use the real constraints. */
export async function createTestDatabase(): Promise<PrismaClient> {
  const postgres = new PGlite();
  const migrations = readdirSync(MIGRATIONS, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  for (const name of migrations) {
    await postgres.exec(readFileSync(join(MIGRATIONS, name, "migration.sql"), "utf8"));
  }
  return new PrismaClient({ adapter: new PrismaPGlite(postgres) });
}

export function createTestUser(database: PrismaClient, id: string) {
  return database.user.create({
    data: { id, name: id, email: `${id}@example.test`, username: id.toLowerCase() },
  });
}
