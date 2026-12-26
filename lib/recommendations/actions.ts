"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isConnected } from "@/lib/chatgpt/session";
import { db } from "@/lib/db";
import { updateRecommendations } from "./update";

/** Someone's own choice to have suggestions picked by a language model. Off until they turn it on. */
export async function setRecommendations(
  wanted: boolean,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Sign in to change this" };
  const recommendations = wanted === true;
  if (recommendations && !(await isConnected())) {
    return { ok: false, error: "This is not available right now" };
  }
  await db().profile.upsert({
    where: { userId: user.id },
    create: { userId: user.id, recommendations },
    update: { recommendations },
  });
  if (recommendations) after(() => updateRecommendations(user.id));
  else await db().recommendationSet.deleteMany({ where: { userId: user.id } });
  refresh();
  return { ok: true };
}
