import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { DEFAULT_REGION, isRegion } from "@/lib/region";

export const REGION_COOKIE = "region";

/** The country for "Where to watch": from the profile, or a cookie for visitors without an account. */
export const getRegion = cache(async (): Promise<string> => {
  const user = await getCurrentUser();
  const region = user
    ? (await db().profile.findUnique({ where: { userId: user.id }, select: { region: true } }))
        ?.region
    : (await cookies()).get(REGION_COOKIE)?.value;
  return isRegion(region) ? region : DEFAULT_REGION;
});
