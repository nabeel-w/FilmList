import type { Metadata } from "next";
import { tmdbImage, yearOf } from "./format";
import type { TitleDetails } from "./tmdb/types";

export function titleMetadata(title: TitleDetails): Metadata {
  const year = yearOf(title.date);
  const name = year ? `${title.name} (${year})` : title.name;
  const description = title.overview.slice(0, 200) || undefined;
  return {
    title: `${name} | FilmList`,
    description,
    openGraph: {
      title: name,
      description,
      images: title.backdropPath ? [tmdbImage(title.backdropPath, "w1280")] : [],
    },
  };
}
