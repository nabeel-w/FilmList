import type { Metadata } from "next";
import { Suspense } from "react";
import TitleSkeleton from "@/components/titles/TitleSkeleton";
import TitleView, { loadTitle } from "@/components/titles/TitleView";
import { titleMetadata } from "@/lib/title-metadata";

export async function generateMetadata({ params }: PageProps<"/tv/[id]">): Promise<Metadata> {
  return titleMetadata(await loadTitle("tv", (await params).id));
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
