import { titleHref, tmdbImage } from "@/lib/format";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import type { TitleDetails } from "@/lib/tmdb/types";

export type StructuredData = Record<string, unknown>;

const people = (names: string[]) =>
  names.length > 0 ? names.map((name) => ({ "@type": "Person", name })) : undefined;

/**
 * Ratings are left out on purpose: they come from TMDB, and Google does not allow review markup
 * for ratings collected by another site.
 */
export function titleStructuredData(title: TitleDetails): StructuredData {
  const { show } = title;
  const path = titleHref(title);
  const makers = people(title.makers);
  return {
    "@context": "https://schema.org",
    "@type": show ? "TVSeries" : "Movie",
    "@id": absoluteUrl(path),
    url: absoluteUrl(path),
    sameAs: `https://www.themoviedb.org${path}`,
    name: title.name,
    description: title.overview || undefined,
    image: title.posterPath ? tmdbImage(title.posterPath, "w500") : undefined,
    genre: title.genres.length > 0 ? title.genres : undefined,
    contentRating: title.certification ?? undefined,
    actor: people(title.cast.map(({ name }) => name)),
    ...(show
      ? {
          creator: makers,
          startDate: title.date ?? undefined,
          numberOfSeasons: show.seasonCount || undefined,
          numberOfEpisodes: show.episodeCount || undefined,
        }
      : {
          director: makers,
          datePublished: title.date ?? undefined,
          duration: title.runtimeMinutes ? `PT${title.runtimeMinutes}M` : undefined,
        }),
  };
}

export function siteStructuredData(): StructuredData {
  const organization = `${SITE_URL}/#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organization,
        name: SITE_NAME,
        url: SITE_URL,
        logo: absoluteUrl("/icons/icon-512.png"),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        publisher: { "@id": organization },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term}` },
          "query-input": "required name=search_term",
        },
      },
    ],
  };
}

/** Safe inside a script element: "<" is escaped so that text from TMDB cannot close it. */
export function serializeStructuredData(data: StructuredData): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
