import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import FriendsHero from "@/components/hero/FriendsHero";
import ForYou from "@/components/home/ForYou";
import FriendActivity from "@/components/home/FriendActivity";
import Features from "@/components/home/Features";
import JsonLd from "@/components/JsonLd";
import SectionBoundary from "@/components/SectionBoundary";
import SearchForm from "@/components/search/SearchForm";
import TitleRow, { TitleRowSkeleton } from "@/components/titles/TitleRow";
import { pageMetadata } from "@/lib/seo/metadata";
import { siteStructuredData } from "@/lib/seo/structured-data";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { getTrending } from "@/lib/tmdb";
import type { MediaType } from "@/lib/tmdb/types";

export const metadata: Metadata = {
  ...pageMetadata({
    title: `${SITE_NAME}: find movies and TV shows worth watching`,
    description: SITE_DESCRIPTION,
    path: "/",
  }),
  title: { absolute: `${SITE_NAME}: find movies and TV shows worth watching` },
};

const ROWS: { mediaType: MediaType; heading: string }[] = [
  { mediaType: "movie", heading: "Trending movies" },
  { mediaType: "tv", heading: "Trending TV shows" },
];

async function Trending({ mediaType, heading }: (typeof ROWS)[number]) {
  await connection(); // keeps TMDB out of the build, which has no token in CI
  return <TitleRow titles={await getTrending(mediaType)} label={heading} />;
}

export default function HomePage() {
  return (
    <>
      <JsonLd data={siteStructuredData()} />
      <section className="flex flex-col items-center pb-10 text-center sm:pt-4 sm:pb-14">
        <h1 className="text-[2.6rem] leading-[1.05] font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
          Find something <span className="text-gradient-brand">worth watching</span>
        </h1>
        <p className="text-muted-foreground mt-4 max-w-xl text-lg sm:mt-6 sm:text-xl">
          Explore movies and TV shows, see where to watch them, and save the ones you want to see
          next.
        </p>
        <div className="mt-7 flex w-full justify-center sm:mt-9">
          <SearchForm />
        </div>
        <FriendsHero />
      </section>

      <div className="space-y-10">
        <SectionBoundary>
          <Suspense>
            <FriendActivity />
          </Suspense>
        </SectionBoundary>
        <SectionBoundary>
          <Suspense>
            <ForYou />
          </Suspense>
        </SectionBoundary>
        {ROWS.map((row) => (
          <section key={row.mediaType}>
            <h2 className="mb-4 text-2xl font-bold tracking-tight">{row.heading}</h2>
            <SectionBoundary message="These titles could not be loaded.">
              <Suspense fallback={<TitleRowSkeleton />}>
                <Trending {...row} />
              </Suspense>
            </SectionBoundary>
          </section>
        ))}
      </div>

      <Features />
    </>
  );
}
