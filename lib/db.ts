import "server-only";
import { PrismaNeon } from "@prisma/adapter-neon";
import { env } from "./env";
import { PrismaClient } from "./generated/prisma/client";

const globalForPrisma = globalThis as typeof globalThis & { prisma?: PrismaClient };

function createClient() {
  return new PrismaClient({ adapter: new PrismaNeon({ connectionString: env().DATABASE_URL }) });
}

/** One client per server instance, kept across hot reloads in development. */
export function db(): PrismaClient {
  return (globalForPrisma.prisma ??= createClient());
}
