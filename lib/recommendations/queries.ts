import "server-only";
import { db } from "@/lib/db";
import type { TitleSummary } from "@/lib/tmdb/types";
import { loadTitles } from "@/lib/watchlist/titles";
import { getTaste, titleKey } from "./taste";
import { picksSchema } from "./update";

const MIN_SHOWN = 4;
const MAX_SHOWN = 12;

export interface Suggestions {
  /** Whether a language model chose these. */
  personal: boolean;
  titles: { title: TitleSummary; reason: string | null }[];
}

/** The stored choices, or what TMDB recommends. Never asks the model. */
export async function getSuggestions(userId: string): Promise<Suggestions> {
  const [profile, set, items] = await Promise.all([
    db().profile.findUnique({ where: { userId }, select: { recommendations: true } }),
    db().recommendationSet.findUnique({ where: { userId } }),
    db().watchlistItem.findMany({ where: { userId }, select: { mediaType: true, tmdbId: true } }),
  ]);
  const picks = profile?.recommendations ? picksSchema.safeParse(set?.picks).data : undefined;
  if (picks) {
    const saved = new Set(
      items.map((item) => titleKey({ mediaType: item.mediaType, id: item.tmdbId })),
    );
    const loaded = await loadTitles(picks);
    const titles = loaded.flatMap(({ item, title }) =>
      title && !saved.has(titleKey(title)) ? [{ title, reason: item.reason || null }] : [],
    );
    if (titles.length >= MIN_SHOWN) return { personal: true, titles };
  }
  const { candidates } = items.length > 0 ? await getTaste(userId) : { candidates: [] };
  const titles = candidates.slice(0, MAX_SHOWN).map((title) => ({ title, reason: null }));
  return { personal: false, titles: titles.length >= MIN_SHOWN ? titles : [] };
}
