"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { isRegion } from "@/lib/region";
import { REGION_COOKIE } from "./region";

const ONE_YEAR = 365 * 24 * 60 * 60;

export async function setRegion(
  region: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!isRegion(region)) return { ok: false, error: "That country is not available" };
  const user = await getCurrentUser();
  if (user) {
    await db().profile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, region },
      update: { region },
    });
  } else {
    (await cookies()).set(REGION_COOKIE, region, {
      maxAge: ONE_YEAR,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }
  refresh();
  return { ok: true };
}
