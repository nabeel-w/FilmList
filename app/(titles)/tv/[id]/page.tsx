import type { Metadata } from "next";
import { Suspense } from "react";
import TitleSkeleton from "@/components/titles/TitleSkeleton";
import TitleView, { loadTitleMetadata } from "@/components/titles/TitleView";

export async function generateMetadata({ params }: PageProps<"/tv/[id]">): Promise<Metadata> {
  return loadTitleMetadata("tv", (await params).id);
}

export default function Page({ params }: PageProps<"/tv/[id]">) {
  return (
    <Suspense fallback={<TitleSkeleton />}>
      {params.then(({ id }) => (
        <TitleView mediaType="tv" id={id} />
      ))}
    </Suspense>
  );
}
