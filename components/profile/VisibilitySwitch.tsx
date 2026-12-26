"use client";

import Switch from "@/components/forms/Switch";
import { setWatchlistVisibility } from "@/lib/profile/actions";

export default function VisibilitySwitch({ isPublic }: { isPublic: boolean }) {
  return (
    <Switch
      label="Public watchlist"
      checked={isPublic}
      save={setWatchlistVisibility}
      note={(shown) =>
        shown
          ? "Anyone who opens your profile can see your watchlist, statuses and favourites. Friends also see your latest titles on their home page."
          : "Only you can see your watchlist. Other people see an empty one."
      }
    />
  );
}
