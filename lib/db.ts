import "server-only";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "./env";
import { PrismaClient } from "./generated/prisma/client";

const globalForPrisma = globalThis as typeof globalThis & { prisma?: PrismaClient };

function createClient() {
  const connectionString = env().DATABASE_URL;
  // Neon is reached through its own proxy. Any other Postgres, such as the local one, is not.
  const isNeon = new URL(connectionString).hostname.endsWith(".neon.tech");
  const Adapter = isNeon ? PrismaNeon : PrismaPg;
  return new PrismaClient({ adapter: new Adapter({ connectionString }) });
}

/** One client per server instance, kept across hot reloads in development. */
export function db(): PrismaClient {
  return (globalForPrisma.prisma ??= createClient());
}
