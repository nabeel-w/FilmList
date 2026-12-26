import { getCurrentUser } from "@/lib/auth";
import { countReceivedRequests } from "@/lib/friends/store";

/** How many friend requests are waiting. Sits on the corner of the friends icon. */
export default async function RequestCount() {
  const user = await getCurrentUser();
  const count = user ? await countReceivedRequests(user.id) : 0;
  if (count === 0) return null;
  return (
    <span className="bg-brand-strong absolute -top-2 left-1/2 min-w-5 rounded-full px-1 text-center text-xs leading-5 font-bold text-white">
      {count > 9 ? "9+" : count}
      <span className="sr-only"> new requests, </span>
    </span>
  );
}
