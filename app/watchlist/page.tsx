import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import StatusSelect from "@/components/titles/StatusSelect";
import TitleCard from "@/components/titles/TitleCard";
import { TITLE_GRID, TitleGridSkeleton } from "@/components/titles/TitleGrid";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { signInHref } from "@/lib/navigation";
import { DEFAULT_REGION } from "@/lib/region";
import { getTitle } from "@/lib/tmdb";

export const metadata: Metadata = { title: "Watchlist" };

function Notice({ text, href, action }: { text: string; href: string; action: string }) {
  return (
    <div className="bg-card rounded-xl border p-8 text-center">
      <p className="text-muted-foreground mb-5 text-lg">{text}</p>
      <Button asChild size="lg">
        <Link href={href}>{action}</Link>
      </Button>
    </div>
  );
}

async function WatchlistItems() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Notice
        text="Sign in to see your watchlist."
        href={signInHref("/watchlist")}
        action="Sign in"
      />
    );
  }

  const items = await db().watchlistItem.findMany({
    where: { userId: user.id },
    orderBy: { addedAt: "desc" },
  });
  if (items.length === 0) {
    return <Notice text="Your watchlist is empty." href="/" action="Find something to watch" />;
  }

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
        <p role="status" className="bg-accent text-accent-foreground mb-5 rounded-md p-3">
          {missing} saved {missing === 1 ? "title" : "titles"} could not be loaded right now.
        </p>
      )}
      <ul className={TITLE_GRID}>
        {loaded.map(
          ({ item, title }) =>
            title && (
              <li key={item.id} className="flex flex-col justify-between">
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
    <>
      <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">Your watchlist</h1>
      <Suspense fallback={<TitleGridSkeleton />}>
        <WatchlistItems />
      </Suspense>
    </>
  );
}
