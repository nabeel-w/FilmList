import "server-only";
import { db } from "@/lib/db";
import { createCode } from "./code";

const DAYS = 7;

export interface Invite {
  code: string;
  inviterId: string;
  expiresAt: Date;
}

/** The person's current link, or null. */
export function getInvite(inviterId: string): Promise<Invite | null> {
  return db().invite.findFirst({ where: { inviterId, expiresAt: { gt: new Date() } } });
}

/** Creates a link. An earlier one stops working. */
export async function createInvite(inviterId: string): Promise<Invite> {
  const values = { code: createCode(), expiresAt: new Date(Date.now() + DAYS * 86_400_000) };
  return db().invite.upsert({
    where: { inviterId },
    create: { inviterId, ...values },
    update: { ...values, createdAt: new Date() },
  });
}

export async function deleteInvite(inviterId: string): Promise<void> {
  await db().invite.deleteMany({ where: { inviterId } });
}

export function findInvite(code: string): Promise<Invite | null> {
  return db().invite.findFirst({ where: { code, expiresAt: { gt: new Date() } } });
}
