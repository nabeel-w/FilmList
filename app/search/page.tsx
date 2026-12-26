import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import SearchForm from "@/components/SearchForm";
import TitleGrid, { TitleGridSkeleton } from "@/components/TitleGrid";
import { searchTitles } from "@/lib/tmdb";

export const metadata: Metadata = { title: "Search | FilmList" };

type SearchPageProps = PageProps<"/search">;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

async function Results({ searchParams }: Pick<SearchPageProps, "searchParams">) {
  const params = await searchParams;
  const query = first(params.q)?.trim() ?? "";
  const requestedPage = Number(first(params.page)) || 1;
  if (!query) {
    return (
      <>
        <SearchForm />
        <p>Type a title to start searching.</p>
      </>
    );
  }

  const { titles, page, totalPages } = await searchTitles(query, requestedPage);
  const pageHref = (target: number) =>
    `/search?${new URLSearchParams({ q: query, page: `${target}` })}`;

  return (
    <>
      <SearchForm key={query} defaultValue={query} />
      <h1 className="mb-4 text-2xl font-semibold">Results for “{query}”</h1>
      {titles.length > 0 ? <TitleGrid titles={titles} /> : <p>Nothing to show here.</p>}
      {totalPages > 1 && (
        <nav aria-label="Search pages" className="mt-8 flex items-center justify-center gap-4">
          {page > 1 && (
            <Link className="outline_btn" href={pageHref(page - 1)}>
              Previous
            </Link>
          )}
          <span>
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link className="outline_btn" href={pageHref(page + 1)}>
              Next
            </Link>
          )}
        </nav>
      )}
    </>
  );
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <section className="w-full pb-12">
      <Suspense fallback={<TitleGridSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
