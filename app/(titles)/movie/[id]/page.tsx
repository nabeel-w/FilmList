import type { Metadata } from "next";
import { Suspense } from "react";
import TitleSkeleton from "@/components/titles/TitleSkeleton";
import TitleView, { loadTitle } from "@/components/titles/TitleView";
import { titleMetadata } from "@/lib/title-metadata";

export async function generateMetadata({ params }: PageProps<"/movie/[id]">): Promise<Metadata> {
  return titleMetadata(await loadTitle("movie", (await params).id));
}

export default function Page({ params }: PageProps<"/movie/[id]">) {
  return (
    <Suspense fallback={<TitleSkeleton />}>
      {params.then(({ id }) => (
        <TitleView mediaType="movie" id={id} />
      ))}
    </Suspense>
  );
}
