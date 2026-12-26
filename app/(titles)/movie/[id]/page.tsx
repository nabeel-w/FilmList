import type { Metadata } from "next";
import { Suspense } from "react";
import TitleSkeleton from "@/components/titles/TitleSkeleton";
import TitleView, { loadTitleMetadata } from "@/components/titles/TitleView";

export async function generateMetadata({ params }: PageProps<"/movie/[id]">): Promise<Metadata> {
  return loadTitleMetadata("movie", (await params).id);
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
