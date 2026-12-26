import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Notice from "@/components/layout/Notice";
import SearchForm from "@/components/search/SearchForm";
import TitleGrid, { TitleGridSkeleton } from "@/components/titles/TitleGrid";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/seo/metadata";
import { searchTitles } from "@/lib/tmdb";
import pointing from "@/public/characters/pointing.webp";
import remote from "@/public/characters/remote.webp";

export const metadata: Metadata = pageMetadata({
  title: "Search movies and TV shows",
  description:
    "Search movies and TV shows by name to see ratings, cast, trailers and where to watch.",
  path: "/search",
  index: false,
});

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

async function Results({ query, requestedPage }: { query: string; requestedPage: number }) {
  const { titles, page, totalPages } = await searchTitles(query, requestedPage);
  const pageHref = (target: number) =>
    `/search?${new URLSearchParams({ q: query, page: `${target}` })}`;

  return (
    <>
      {titles.length > 0 ? (
        <TitleGrid titles={titles} />
      ) : (
        <Notice
          image={pointing}
          heading={<h2>{totalPages > 1 ? "Nothing on this page" : "No matches"}</h2>}
          text={
            totalPages > 1
              ? "Titles with too little information are hidden. Try the next page."
              : "Check the spelling, or try a shorter name."
          }
        />
      )}
      {totalPages > 1 && (
        <nav aria-label="Search pages" className="mt-10 flex items-center justify-center gap-4">
          {page > 1 && (
            <Button asChild variant="outline" size="icon">
              <Link href={pageHref(page - 1)} aria-label="Previous page">
                <ChevronLeft aria-hidden="true" />
              </Link>
            </Button>
          )}
          <span className="text-sm font-medium">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Button asChild variant="outline" size="icon">
              <Link href={pageHref(page + 1)} aria-label="Next page">
                <ChevronRight aria-hidden="true" />
              </Link>
            </Button>
          )}
        </nav>
      )}
    </>
  );
}

async function SearchContent({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const params = await searchParams;
  const query = first(params.q)?.trim() ?? "";
  const requestedPage = Number(first(params.page)) || 1;

  return (
    <>
      <SearchForm key={query} defaultValue={query} />
      <h1 className="mt-8 mb-5 text-2xl font-bold tracking-tight">
        {query ? `Results for “${query}”` : "Search movies and TV shows"}
      </h1>
      {!query && (
        <Notice
          image={remote}
          heading={<h2>What are you in the mood for?</h2>}
          text="Type the name of a movie or TV show above."
        />
      )}
      {query && (
        <Suspense key={`${query}-${requestedPage}`} fallback={<TitleGridSkeleton />}>
          <Results query={query} requestedPage={requestedPage} />
        </Suspense>
      )}
    </>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Suspense fallback={<SearchForm />}>
      <SearchContent searchParams={searchParams} />
    </Suspense>
  );
}
