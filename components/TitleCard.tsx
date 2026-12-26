import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatRating, titleHref, tmdbImage, yearOf } from "@/lib/format";
import type { TitleSummary } from "@/lib/tmdb/types";

export default function TitleCard({ title }: { title: TitleSummary }) {
  const rating = formatRating(title.rating);
  const facts = [yearOf(title.date), title.mediaType === "tv" ? "TV" : "Movie"].filter(Boolean);

  return (
    <Link href={titleHref(title)} className="block overflow-hidden rounded-lg bg-white shadow-lg">
      {title.posterPath ? (
        <Image
          className="aspect-[2/3] w-full object-cover"
          width={342}
          height={513}
          sizes="(min-width: 640px) 25vw, 50vw"
          src={tmdbImage(title.posterPath, "w342")}
          alt=""
        />
      ) : (
        <div className="flex-center aspect-[2/3] bg-gray-200 text-sm text-gray-500">No poster</div>
      )}
      <div className="p-3">
        <h3 className="line-clamp-2 font-bold">{title.name}</h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-gray-600">
          {facts.join(" · ")}
          {rating && (
            <span className="ml-auto flex items-center gap-1 font-semibold">
              <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span className="sr-only">Rated </span>
              {rating}
            </span>
          )}
        </p>
      </div>
    </Link>
  );
}
