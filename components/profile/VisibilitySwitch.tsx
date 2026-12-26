"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { setWatchlistVisibility } from "@/lib/profile/actions";

export default function VisibilitySwitch({ isPublic }: { isPublic: boolean }) {
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(isPublic);

  function toggle() {
    startTransition(async () => {
      setShown(!shown);
      try {
        const result = await setWatchlistVisibility(!shown);
        if (!result.ok) toast.error(result.error);
      } catch {
        toast.error("Could not change who sees your watchlist, please try again");
      }
    });
  }

  return (
    <div className="flex items-center justify-between gap-5">
      <div>
        <p id="visibility-label" className="font-semibold">
          Public watchlist
        </p>
        <p id="visibility-note" className="text-muted-foreground mt-1 text-sm">
          {shown
            ? "Anyone who opens your profile can see your watchlist, statuses and favourites. Friends also see your latest titles on their home page."
            : "Only you can see your watchlist. Other people see an empty one."}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={shown}
        aria-labelledby="visibility-label"
        aria-describedby="visibility-note"
        disabled={pending}
        onClick={toggle}
        className="group focus-visible:ring-ring/60 flex h-11 shrink-0 cursor-pointer items-center rounded-full outline-none focus-visible:ring-3"
      >
        <span className="group-aria-checked:bg-success flex h-8 w-14 items-center rounded-full bg-stone-400 p-1 transition-colors">
          <span className="size-6 rounded-full bg-white shadow transition-transform group-aria-checked:translate-x-6" />
        </span>
      </button>
    </div>
  );
}
