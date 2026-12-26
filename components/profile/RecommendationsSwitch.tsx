"use client";

import Switch from "@/components/forms/Switch";
import { setRecommendations } from "@/lib/recommendations/actions";

export default function RecommendationsSwitch({ enabled }: { enabled: boolean }) {
  return (
    <Switch
      label="Suggestions picked by AI"
      checked={enabled}
      save={setRecommendations}
      note={(shown) =>
        shown
          ? "ChatGPT picks titles for your home page, at most once a day. Turn this off to delete them."
          : "If you turn this on, we send OpenAI the names, genres and statuses of titles on your watchlist. Never your name, email or friends."
      }
    />
  );
}
