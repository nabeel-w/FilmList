import { cn } from "cn";
import ScrollRow from "@/components/ScrollRow";
import type { TitleSummary } from "@/lib/tmdb/types";
import TitleCard, { TitleCardSkeleton } from "./TitleCard";

const GAP = "gap-3 sm:gap-5";
const ITEM = "w-36 shrink-0 snap-start sm:w-44 lg:w-48";

export default function TitleRow({ titles, label }: { titles: TitleSummary[]; label: string }) {
  return (
    <ScrollRow className={GAP} label={label}>
      {titles.map((title) => (
        <li key={`${title.mediaType}-${title.id}`} className={ITEM}>
          <TitleCard title={title} />
        </li>
      ))}
    </ScrollRow>
  );
}

export function TitleRowSkeleton() {
  return (
    <div className={cn("scroll-row", GAP)} role="status" aria-label="Loading titles">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className={ITEM}>
          <TitleCardSkeleton />
        </div>
      ))}
    </div>
  );
}
