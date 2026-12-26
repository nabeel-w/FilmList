import type { Metadata } from "next";
import { titleHref } from "@/lib/format";
import { SITE_NAME } from "@/lib/site";
import type { TitleDetails } from "@/lib/tmdb/types";
import { describe, hasWatchOptions, nameWithYear } from "./summary";

interface PageMetadata {
  title: string;
  description: string;
  path: string;
  /** False for private pages and for pages with nothing to find. Their links are still followed. */
  index?: boolean;
}

export function pageMetadata({ title, description, path, index = true }: PageMetadata): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: index ? undefined : { index: false, follow: true },
    openGraph: { title, description, url: path, siteName: SITE_NAME, type: "website" },
  };
}

export function titleMetadata(title: TitleDetails): Metadata {
  const name = nameWithYear(title);
  const path = titleHref(title);
  const description = describe(title);
  return {
    ...pageMetadata({
      title: hasWatchOptions(title) ? `Where to watch ${name}` : name,
      description,
      path,
    }),
    openGraph: {
      title: name,
      description,
      url: path,
      siteName: SITE_NAME,
      type: title.show ? "video.tv_show" : "video.movie",
      images: [
        {
          url: `/og${path}`,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: `${name} on a FilmList movie night card`,
        },
      ],
    },
  };
}
