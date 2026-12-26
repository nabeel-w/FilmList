import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { titleHref } from "@/lib/format";
import { absoluteUrl } from "@/lib/site";
import { getPopular, getTrending } from "@/lib/tmdb";
import type { TitleSummary } from "@/lib/tmdb/types";

const POPULAR_PAGES = [1, 2, 3, 4, 5];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // keeps TMDB out of the build, which has no token in CI

  const lists = await Promise.allSettled(
    (["movie", "tv"] as const).flatMap((mediaType) => [
      getTrending(mediaType),
      ...POPULAR_PAGES.map((page) => getPopular(mediaType, page)),
    ]),
  );
  const titles = lists.flatMap<TitleSummary>((list) =>
    list.status === "fulfilled" ? list.value : [],
  );
  const paths = new Set(["/", "/support", "/privacy", "/terms", ...titles.map(titleHref)]);
  return [...paths].map((path) => ({ url: absoluteUrl(path) }));
}
