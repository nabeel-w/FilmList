import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Notice from "@/components/layout/Notice";
import FavouriteButton from "@/components/titles/FavouriteButton";
import StatusSelect from "@/components/titles/StatusSelect";
import TitleCard from "@/components/titles/TitleCard";
import { TITLE_GRID, TitleGridSkeleton } from "@/components/titles/TitleGrid";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { signInHref } from "@/lib/navigation";
import { pageMetadata } from "@/lib/seo/metadata";
import { loadTitles } from "@/lib/watchlist/titles";
import popcorn from "@/public/characters/popcorn.webp";
import waving from "@/public/characters/waving.webp";

export const metadata: Metadata = pageMetadata({
  title: "Watchlist",
  description: "The movies and TV shows you have saved to watch.",
  path: "/watchlist",
  index: false,
});

async function WatchlistItems() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Notice
        image={waving}
        heading={<h2>Come on in</h2>}
        text="Sign in to see your watchlist, or create an account to start one."
      >
        <Button asChild size="lg">
          <Link href={signInHref("/watchlist")}>Sign in</Link>
        </Button>
      </Notice>
    );
  }

  const items = await db().watchlistItem.findMany({
    where: { userId: user.id },
    orderBy: { addedAt: "desc" },
  });
  if (items.length === 0) {
    return (
      <Notice
        image={popcorn}
        heading={<h2>The popcorn is ready</h2>}
        text="Your watchlist is empty. Save a movie or TV show and it will show up here."
      >
        <Button asChild size="lg">
          <Link href="/">Find something to watch</Link>
        </Button>
      </Notice>
    );
  }

  const loaded = await loadTitles(items);
  const missing = loaded.filter(({ title }) => !title).length;

  return (
    <>
      {missing > 0 && (
        <p role="status" className="bg-accent text-accent-foreground mb-5 rounded-md p-3">
          {missing} saved {missing === 1 ? "title" : "titles"} could not be loaded right now.
        </p>
      )}
      <ul className={TITLE_GRID}>
        {loaded.map(
          ({ item, title }) =>
            title && (
              <li key={item.id} className="flex flex-col justify-between">
                <div className="relative">
                  <TitleCard title={title} />
                  <FavouriteButton
                    title={{ mediaType: title.mediaType, id: title.id }}
                    name={title.name}
                    favourite={item.favourite}
                  />
                </div>
                <StatusSelect
                  title={{ mediaType: title.mediaType, id: title.id }}
                  name={title.name}
                  status={item.status}
                />
              </li>
            ),
        )}
      </ul>
    </>
  );
}

export default function WatchlistPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">Your watchlist</h1>
      <Suspense fallback={<TitleGridSkeleton />}>
        <WatchlistItems />
      </Suspense>
    </>
  );
}
