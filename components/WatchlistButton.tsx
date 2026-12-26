"use client";

import { useState, useTransition } from "react";
import { addToWatchlist, removeFromWatchlist, type TitleRef } from "@/lib/watchlist/actions";

interface WatchlistButtonProps {
  title: TitleRef;
  saved: boolean;
}

export default function WatchlistButton({ title, saved }: WatchlistButtonProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle() {
    startTransition(async () => {
      const result = await (saved ? removeFromWatchlist(title) : addToWatchlist(title));
      setError(result.ok ? null : result.error);
    });
  }

  return (
    <div>
      <button
        type="button"
        className={saved ? "outline_btn" : "black_btn"}
        disabled={pending}
        onClick={toggle}
      >
        {saved ? "Remove from watchlist" : "Add to watchlist"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
