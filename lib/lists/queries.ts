import "server-only";
import { cache } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getPeople, type Person } from "@/lib/profile/queries";
import { getList } from "./store";

/** A list as the signed-in person may see it, or null. Runs once per request. */
export const loadList = cache(async (id: string) => {
  const user = await getCurrentUser();
  const list = user && (await getList(user.id, id));
  if (!list) return null;
  const adders = list.items.flatMap((item) => item.addedById ?? []);
  const ids = new Set([...list.members.map((member) => member.userId), ...adders]);
  const people = new Map<string, Person>(
    (await getPeople([...ids])).map((person) => [person.id, person]),
  );
  return { ...list, viewerId: user.id, people };
});

export type LoadedList = NonNullable<Awaited<ReturnType<typeof loadList>>>;
