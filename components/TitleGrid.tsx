import type { TitleSummary } from "@/lib/tmdb/types";
import LoadingCard from "./LoadingCard";
import TitleCard from "./TitleCard";

const GRID = "grid w-full grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5";

export default function TitleGrid({ titles }: { titles: TitleSummary[] }) {
  return (
    <ul className={GRID}>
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
    <div className={GRID} role="status" aria-label="Loading titles">
      {Array.from({ length: 10 }, (_, index) => (
        <LoadingCard key={index} />
      ))}
    </div>
  );
}
