import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import Notice from "@/components/layout/Notice";
import FilterBar, { type Filter } from "@/components/filters/FilterBar";
import LiveSearch from "@/components/search/LiveSearch";
import SearchForm from "@/components/search/SearchForm";
import TitleGrid, { TitleGridSkeleton } from "@/components/titles/TitleGrid";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  BROWSE_SORTS,
  FIRST_YEAR,
  readSearch,
  searchHref,
  toOptions,
  TYPES,
  type Search,
} from "@/lib/filters";
import { browseTitles, searchTitles } from "@/lib/tmdb";
import { GENRES } from "@/lib/tmdb/genres";
import pointing from "@/public/characters/pointing.webp";

export const metadata: Metadata = pageMetadata({
  title: "Search and browse movies and TV shows",
  description: "Search movies and TV shows by name, or browse them by genre, year and rating.",
  path: "/search",
  index: false,
});

function filtersFor({ query, type, genre, year, sort }: Search, currentYear: number): Filter[] {
  const typeFilter = {
    name: "type",
    label: "Type",
    value: type ?? "",
    options: query
      ? toOptions(TYPES, "Movies and TV")
      : [
          { value: "", label: TYPES.movie },
          { value: "tv", label: TYPES.tv },
        ],
  };
  if (query) return [typeFilter];
  const years = Array.from({ length: currentYear - FIRST_YEAR + 1 }, (_, index) => {
    const value = `${currentYear - index}`;
    return { value, label: value };
  });
  const genres = Object.entries(GENRES[type ?? "movie"])
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "en"));
  return [
    { ...typeFilter, value: type === "tv" ? "tv" : "" },
    {
      name: "genre",
      label: "Genre",
      value: genre ? `${genre}` : "",
      options: [{ value: "", label: "Any genre" }, ...genres],
    },
    {
      name: "year",
      label: "Year",
      value: year ? `${year}` : "",
      options: [{ value: "", label: "Any year" }, ...years],
    },
    {
      name: "sort",
      label: "Sort by",
      value: sort === "popular" ? "" : sort,
      options: toOptions(BROWSE_SORTS).map((option) =>
        option.value === "popular" ? { ...option, value: "" } : option,
      ),
    },
  ];
}

async function Results({ search, today }: { search: Search; today: string }) {
  const { query, type, genre, year, sort } = search;
  const { titles, page, totalPages } = query
    ? await searchTitles(query, search.page, type)
    : await browseTitles({
        mediaType: type ?? "movie",
        genre,
        year,
        sort,
        page: search.page,
        today,
      });

  return (
    <>
      {titles.length > 0 ? (
        <>
          <h2 className="sr-only">Titles</h2>
          <TitleGrid titles={titles} />
        </>
      ) : (
        <Notice
          image={pointing}
          heading={<h2>{totalPages > 1 ? "Nothing on this page" : "No matches"}</h2>}
          text={
            totalPages > 1
              ? "Titles with too little information are hidden. Try another page."
              : query
                ? "Check the spelling, or try a shorter name."
                : "Try another genre or year."
          }
        />
      )}
      {totalPages > 1 && (
        <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-4">
          {page > 1 && (
            <Button asChild variant="outline" size="icon">
              <Link href={searchHref({ ...search, page: page - 1 })} aria-label="Previous page">
                <ChevronLeft aria-hidden="true" />
              </Link>
            </Button>
          )}
          <span className="text-sm font-medium">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Button asChild variant="outline" size="icon">
              <Link href={searchHref({ ...search, page: page + 1 })} aria-label="Next page">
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
  await connection(); // the date below is the visitor's, not that of an earlier render
  const today = new Date().toISOString().slice(0, 10);
  const currentYear = Number(today.slice(0, 4));
  const search = readSearch(params, currentYear);
  const { query, type } = search;

  return (
    <>
      <LiveSearch query={query} type={type} />
      <h1 className="mt-8 mb-4 text-2xl font-bold tracking-tight">
        {query ? `Results for “${query}”` : "Browse movies and TV shows"}
      </h1>
      <FilterBar
        path="/search"
        filters={filtersFor(search, currentYear)}
        keep={query ? { q: query } : undefined}
      />
      <div className="mt-6">
        <Suspense key={searchHref(search)} fallback={<TitleGridSkeleton />}>
          <Results search={search} today={today} />
        </Suspense>
      </div>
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
