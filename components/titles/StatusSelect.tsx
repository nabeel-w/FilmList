"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { setWatchStatus, type TitleRef, type WatchStatus } from "@/lib/watchlist/actions";

const LABELS: Record<WatchStatus, string> = {
  PLANNED: "Plan to watch",
  WATCHING: "Watching",
  WATCHED: "Watched",
};

interface StatusSelectProps {
  title: TitleRef;
  name: string;
  status: WatchStatus;
}

/** A native select, because phones show it as a large, familiar picker. */
export default function StatusSelect({ title, name, status }: StatusSelectProps) {
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(status);

  function change(next: WatchStatus) {
    startTransition(async () => {
      setShown(next);
      try {
        const result = await setWatchStatus(title, next);
        if (!result.ok) toast.error(result.error);
      } catch {
        toast.error("Could not update the status, please try again");
      }
    });
  }

  return (
    <select
      aria-label={`Status of ${name}`}
      className="border-input bg-card focus-visible:ring-ring/50 mt-2 h-11 w-full rounded-md border px-2 text-base outline-none focus-visible:ring-3 md:h-10 md:text-sm"
      value={shown}
      disabled={pending}
      onChange={(event) => change(event.target.value as WatchStatus)}
    >
      {Object.entries(LABELS).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
