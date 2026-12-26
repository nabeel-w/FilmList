import "server-only";
import type { MediaType } from "@/lib/generated/prisma/enums";
import { DEFAULT_REGION } from "@/lib/region";
import { getTitle } from "@/lib/tmdb";
import type { TitleDetails } from "@/lib/tmdb/types";

/** Adds the title to each saved item. One that fails to load gets null and does not hide the rest. */
export function loadTitles<Item extends { mediaType: MediaType; tmdbId: number }>(
  items: Item[],
): Promise<{ item: Item; title: TitleDetails | null }[]> {
  return Promise.all(
    items.map(async (item) => ({
      item,
      title: await getTitle(
        item.mediaType === "MOVIE" ? "movie" : "tv",
        item.tmdbId,
        DEFAULT_REGION,
      ).catch(() => null),
    })),
  );
}
