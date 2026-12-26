import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatRating, titleHref, tmdbImage, yearOf } from "@/lib/format";
import type { TitleSummary } from "@/lib/tmdb/types";
import reel from "@/public/characters/reel.webp";

export default function TitleCard({ title }: { title: TitleSummary }) {
  const rating = formatRating(title.rating);
  const facts = [title.mediaType === "tv" ? "TV" : "Movie", yearOf(title.date)].filter(Boolean);

  return (
    <Link
      href={titleHref(title)}
      className="group focus-visible:ring-ring/60 block rounded-lg outline-none focus-visible:ring-3"
    >
      <div className="bg-muted relative aspect-2/3 overflow-hidden rounded-lg shadow-sm ring-1 ring-black/5">
        {title.posterPath ? (
          <Image
            src={tmdbImage(title.posterPath, "w342")}
            alt=""
            fill
            sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="text-muted-foreground flex size-full flex-col items-center justify-center gap-2 text-sm">
            <Image src={reel} alt="" className="size-16 opacity-80" />
            No poster
          </div>
        )}
        {rating && (
          <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-black/75 px-2 py-1 text-xs font-semibold text-white">
            <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span className="sr-only">Rated </span>
            {rating}
          </span>
        )}
      </div>
      <h3 className="group-hover:text-brand-strong mt-2 line-clamp-2 leading-snug font-semibold">
        {title.name}
      </h3>
      <p className="text-muted-foreground mt-0.5 text-sm">{facts.join(" · ")}</p>
    </Link>
  );
}

export function TitleCardSkeleton() {
  return (
    <div>
      <div className="bg-muted aspect-2/3 animate-pulse rounded-lg" />
      <div className="bg-muted mt-2 h-5 animate-pulse rounded" />
      <div className="bg-muted mt-1 h-4 w-1/2 animate-pulse rounded" />
    </div>
  );
}
