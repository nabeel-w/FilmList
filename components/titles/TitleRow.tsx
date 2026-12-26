import type { TitleSummary } from "@/lib/tmdb/types";
import TitleCard, { TitleCardSkeleton } from "./TitleCard";

/** Swipes sideways to the edge of the screen on phones and tablets. */
const ROW = "scroll-row -mx-4 gap-3 px-4 pb-2 scroll-px-4 sm:-mx-6 sm:gap-5 sm:px-6 sm:scroll-px-6";
const ITEM = "w-36 shrink-0 snap-start sm:w-44 lg:w-48";

export default function TitleRow({ titles, label }: { titles: TitleSummary[]; label: string }) {
  return (
    <ul className={ROW} aria-label={label}>
      {titles.map((title) => (
        <li key={`${title.mediaType}-${title.id}`} className={ITEM}>
          <TitleCard title={title} />
        </li>
      ))}
    </ul>
  );
}

export function TitleRowSkeleton() {
  return (
    <div className={ROW} role="status" aria-label="Loading titles">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className={ITEM}>
          <TitleCardSkeleton />
        </div>
      ))}
    </div>
  );
}
