import type { Metadata } from "next";
import { Suspense } from "react";
import StatusSelect from "@/components/StatusSelect";
import TitleCard from "@/components/TitleCard";
import { TitleGridSkeleton } from "@/components/TitleGrid";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { DEFAULT_REGION } from "@/lib/region";
import { getTitle } from "@/lib/tmdb";

export const metadata: Metadata = { title: "Watchlist | FilmList" };

async function WatchlistItems() {
  const user = await getCurrentUser();
  if (!user) return <p className="text-center text-lg">Sign in to see your watchlist.</p>;

  const items = await db().watchlistItem.findMany({
    where: { userId: user.id },
    orderBy: { addedAt: "desc" },
  });
  if (items.length === 0) return <p className="text-center text-lg">Your watchlist is empty.</p>;

  const loaded = await Promise.all(
    items.map(async (item) => ({
      item,
      // One title that fails to load must not hide the rest.
      title: await getTitle(
        item.mediaType === "MOVIE" ? "movie" : "tv",
        item.tmdbId,
        DEFAULT_REGION,
      ).catch(() => null),
    })),
  );
  const missing = loaded.filter(({ title }) => !title).length;

  return (
    <>
      {missing > 0 && (
        <p role="status" className="mb-4 text-center">
          {missing} saved {missing === 1 ? "title" : "titles"} could not be loaded right now.
        </p>
      )}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
        {loaded.map(
          ({ item, title }) =>
            title && (
              <li key={item.id}>
                <TitleCard title={title} />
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
    <section className="w-full pb-12">
      <h1 className="head_text mb-10 text-center">Watchlist</h1>
      <Suspense fallback={<TitleGridSkeleton />}>
        <WatchlistItems />
      </Suspense>
    </section>
  );
}
