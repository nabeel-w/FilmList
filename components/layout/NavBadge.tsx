import { cache } from "react";
import { getCurrentUser } from "@/lib/auth";
import { countReceivedRequests } from "@/lib/friends/store";
import { countNewLists } from "@/lib/lists/store";

const BADGES = {
  friends: { count: countReceivedRequests, label: "new request" },
  lists: { count: countNewLists, label: "new list" },
};
type BadgeName = keyof typeof BADGES;

/** The navigation is on the page twice, for phones and for larger screens. */
const countFor = cache(async (name: BadgeName) => {
  const user = await getCurrentUser();
  return user ? BADGES[name].count(user.id) : 0;
});

/** How many things are waiting. Sits on the corner of the link's icon. */
export default async function NavBadge({ name }: { name: BadgeName }) {
  const count = await countFor(name);
  if (count === 0) return null;
  return (
    <span className="bg-brand-strong absolute -top-2 left-1/2 min-w-5 rounded-full px-1 text-center text-xs leading-5 font-bold text-white">
      {count > 9 ? "9+" : count}
      <span className="sr-only">
        {" "}
        {BADGES[name].label}
        {count === 1 ? "" : "s"},{" "}
      </span>
    </span>
  );
}
