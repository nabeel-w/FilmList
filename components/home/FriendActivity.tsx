import { connection } from "next/server";
import ScrollRow from "@/components/ScrollRow";
import UserAvatar from "@/components/profile/UserAvatar";
import TitleCard from "@/components/titles/TitleCard";
import { TITLE_ROW_GAP, TITLE_ROW_ITEM } from "@/components/titles/TitleRow";
import { getCurrentUser } from "@/lib/auth";
import { getFriendActivity } from "@/lib/friends/activity";
import type { WatchStatus } from "@/lib/generated/prisma/enums";
import { getPeople } from "@/lib/profile/queries";
import { loadTitles } from "@/lib/watchlist/titles";

const DOING: Record<WatchStatus, string> = {
  PLANNED: "Wants to watch",
  WATCHING: "Is watching",
  WATCHED: "Watched",
};

/** What friends are up to. Shows nothing at all when there is nothing to tell. */
export default async function FriendActivity() {
  await connection();
  const user = await getCurrentUser();
  const activity = user ? await getFriendActivity(user.id) : [];
  if (activity.length === 0) return null;

  const [loaded, friends] = await Promise.all([
    loadTitles(activity),
    getPeople([...new Set(activity.map((item) => item.userId))]),
  ]);
  const people = new Map(friends.map((person) => [person.id, person]));
  const entries = loaded.flatMap(({ item, title }) => {
    const person = people.get(item.userId);
    return title && person ? [{ item, title, person }] : [];
  });
  if (entries.length === 0) return null;

  return (
    <section>
      <h2 className="mb-4 text-2xl font-bold tracking-tight">What your friends are up to</h2>
      <ScrollRow label="What your friends are up to" className={TITLE_ROW_GAP}>
        {entries.map(({ item, title, person }) => (
          <li key={item.id} className={TITLE_ROW_ITEM}>
            <div className="mb-2 flex items-center gap-2">
              <UserAvatar person={person} className="size-9" />
              <p className="min-w-0 text-sm leading-tight">
                <span className="block truncate font-semibold">{person.name}</span>
                <span className="text-muted-foreground block truncate">{DOING[item.status]}</span>
              </p>
            </div>
            <TitleCard title={title} />
          </li>
        ))}
      </ScrollRow>
    </section>
  );
}
