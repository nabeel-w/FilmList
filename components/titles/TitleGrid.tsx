import type { TitleSummary } from "@/lib/tmdb/types";
import TitleCard, { TitleCardSkeleton } from "./TitleCard";

export const TITLE_GRID =
  "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6";

export default function TitleGrid({ titles }: { titles: TitleSummary[] }) {
  return (
    <ul className={TITLE_GRID}>
      {titles.map((title) => (
        <li key={`${title.mediaType}-${title.id}`}>
          <TitleCard title={title} />
        </li>
      ))}
    </ul>
  );
}

export function TitleGridSkeleton() {
  return (
    <div className={TITLE_GRID} role="status" aria-label="Loading titles">
      {Array.from({ length: 12 }, (_, index) => (
        <TitleCardSkeleton key={index} />
      ))}
    </div>
  );
}
