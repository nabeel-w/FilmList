import "server-only";
import { db } from "@/lib/db";
import type { TitleDetails, TitleSummary } from "@/lib/tmdb/types";
import { loadTitles } from "@/lib/watchlist/titles";

const MAX_SAVED = 30;
/** Each one is a title whose TMDB recommendations are read. */
const MAX_SEEDS = 10;
const MAX_CANDIDATES = 40;

export const titleKey = (title: { mediaType: string; id: number }) =>
  `${title.mediaType}-${title.id}`.toLowerCase();

export interface Taste {
  saved: { title: TitleDetails; status: "PLANNED" | "WATCHING" | "WATCHED" }[];
  /** Titles from TMDB that are not on the watchlist, best first. */
  candidates: TitleSummary[];
}

/** What someone likes, and what could suit them, worked out from TMDB's own recommendations. */
export async function getTaste(userId: string): Promise<Taste> {
  const items = await db().watchlistItem.findMany({
    where: { userId },
    orderBy: [{ favourite: "desc" }, { updatedAt: "desc" }],
  });
  const known = new Set(
    items.map((item) => titleKey({ mediaType: item.mediaType, id: item.tmdbId })),
  );
  const loaded = await loadTitles(items.slice(0, MAX_SAVED));
  const saved = loaded.flatMap(({ item, title }) =>
    title ? [{ title, status: item.status }] : [],
  );

  // A title that several saved ones lead to is a better guess than one from a single title.
  const found = new Map<string, { title: TitleSummary; score: number }>();
  for (const { title } of saved.slice(0, MAX_SEEDS)) {
    title.recommendations.forEach((candidate, index) => {
      const key = titleKey(candidate);
      if (known.has(key)) return;
      const entry = found.get(key) ?? { title: candidate, score: 0 };
      entry.score += 1 / (index + 5);
      found.set(key, entry);
    });
  }
  const candidates = [...found.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_CANDIDATES)
    .map(({ title }) => title);
  return { saved, candidates };
}
