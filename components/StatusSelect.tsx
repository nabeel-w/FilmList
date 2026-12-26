"use client";

import { useState, useTransition } from "react";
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

export default function StatusSelect({ title, name, status }: StatusSelectProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <select
        aria-label={`Status of ${name}`}
        className="mt-2 w-full rounded-md border border-gray-300 bg-white p-2 text-sm"
        value={status}
        disabled={pending}
        onChange={(event) => {
          const next = event.target.value as WatchStatus;
          startTransition(async () => {
            const result = await setWatchStatus(title, next);
            setError(result.ok ? null : result.error);
          });
        }}
      >
        {Object.entries(LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </>
  );
}
