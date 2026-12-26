import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import FilterBar from "@/components/filters/FilterBar";
import Notice from "@/components/layout/Notice";
import FavouriteButton from "@/components/titles/FavouriteButton";
import StatusSelect from "@/components/titles/StatusSelect";
import TitleCard from "@/components/titles/TitleCard";
import { TITLE_GRID, TitleGridSkeleton } from "@/components/titles/TitleGrid";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  readWatchlistView,
  sortSaved,
  STATUSES,
  toOptions,
  TYPES,
  WATCHLIST_SORTS,
} from "@/lib/filters";
import { signInHref } from "@/lib/navigation";
import { pageMetadata } from "@/lib/seo/metadata";
import { loadTitles } from "@/lib/watchlist/titles";
import pointing from "@/public/characters/pointing.webp";
import popcorn from "@/public/characters/popcorn.webp";
import waving from "@/public/characters/waving.webp";

export const metadata: Metadata = pageMetadata({
  title: "Watchlist",
  description: "The movies and TV shows you have saved to watch.",
  path: "/watchlist",
  index: false,
});

async function WatchlistItems({ searchParams }: Pick<PageProps<"/watchlist">, "searchParams">) {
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

  const { status, type, sort } = readWatchlistView(await searchParams);
  const wanted = items.filter(
    (item) =>
      (!status || item.status === status) &&
      (!type || item.mediaType === (type === "movie" ? "MOVIE" : "TV")),
  );
  const loaded = await loadTitles(wanted);
  const found = loaded.flatMap(({ item, title }) => (title ? [{ item, title }] : []));
  const missing = loaded.length - found.length;

  return (
    <>
      <div className="mb-6">
        <FilterBar
          path="/watchlist"
          filters={[
            {
              name: "status",
              label: "Status",
              value: status ?? "",
              options: toOptions(STATUSES, "Any status"),
            },
            {
              name: "type",
              label: "Type",
              value: type ?? "",
              options: toOptions(TYPES, "Movies and TV"),
            },
            {
              name: "sort",
              label: "Sort by",
              value: sort === "added" ? "" : sort,
              options: toOptions(WATCHLIST_SORTS).map((option) =>
                option.value === "added" ? { ...option, value: "" } : option,
              ),
            },
          ]}
        />
      </div>
      {wanted.length === 0 && (
        <Notice
          image={pointing}
          heading={<h2>Nothing matches</h2>}
          text="No title on your watchlist fits these filters."
        >
          <Button asChild size="lg" variant="outline">
            <Link href="/watchlist">Show everything</Link>
          </Button>
        </Notice>
      )}
      {missing > 0 && (
        <p role="status" className="bg-accent text-accent-foreground mb-5 rounded-md p-3">
          {missing} saved {missing === 1 ? "title" : "titles"} could not be loaded right now.
        </p>
      )}
      {found.length > 0 && <h2 className="sr-only">Titles</h2>}
      <ul className={TITLE_GRID}>
        {sortSaved(found, sort).map(({ item, title }) => (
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
        ))}
      </ul>
    </>
  );
}

export default function WatchlistPage({ searchParams }: PageProps<"/watchlist">) {
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">Your watchlist</h1>
      <Suspense fallback={<TitleGridSkeleton />}>
        <WatchlistItems searchParams={searchParams} />
      </Suspense>
    </>
  );
}
