import { connection } from "next/server";
import { Suspense } from "react";
import SearchForm from "@/components/SearchForm";
import TitleGrid, { TitleGridSkeleton } from "@/components/TitleGrid";
import { getTrending } from "@/lib/tmdb";
import type { MediaType } from "@/lib/tmdb/types";

async function Trending({ mediaType }: { mediaType: MediaType }) {
  await connection(); // keeps TMDB out of the build, which has no token in CI
  return <TitleGrid titles={(await getTrending(mediaType)).slice(0, 10)} />;
}

export default function HomePage() {
  return (
    <section className="flex-center w-full flex-col pb-12">
      <h1 className="head_text text-center">
        Discover & Explore
        <br className="max-md:hidden" />{" "}
        <span className="orange_gradient">Your Favourite Movies</span>
      </h1>
      <p className="desc text-center">
        Explore movies and TV shows, see where to watch them, and keep a watchlist of everything you
        want to see next.
      </p>
      <SearchForm />
      {(["movie", "tv"] as const).map((mediaType) => (
        <section key={mediaType} className="mt-6 w-full">
          <h2 className="mb-4 text-2xl font-semibold">
            Trending {mediaType === "movie" ? "movies" : "TV shows"}
          </h2>
          <Suspense fallback={<TitleGridSkeleton />}>
            <Trending mediaType={mediaType} />
          </Suspense>
        </section>
      ))}
    </section>
  );
}
