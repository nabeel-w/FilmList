import Image from "next/image";
import { cache } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { tmdbImage } from "@/lib/format";
import { getRegion } from "@/lib/preferences/region";
import { DEFAULT_REGION, regionName, REGIONS } from "@/lib/region";
import { hasWatchOptions, summarize } from "@/lib/seo/summary";
import { getWatchOptions } from "@/lib/tmdb";
import type { TitleDetails, WatchOptions, WatchProvider } from "@/lib/tmdb/types";
import RegionSelect from "./RegionSelect";

/** The options in the visitor's country. "failed" when they could not be loaded. */
const loadOptions = cache(
  async (
    title: TitleDetails,
  ): Promise<{ region: string; options: WatchOptions | null | "failed" }> => {
    const region = await getRegion();
    if (region === DEFAULT_REGION) return { region, options: title.watchOptions };
    const options = await getWatchOptions(title.mediaType, title.id, region).catch(
      () => "failed" as const,
    );
    return { region, options };
  },
);

function Providers({ label, providers }: { label: string; providers: WatchProvider[] }) {
  if (providers.length === 0) return null;
  return (
    <div>
      <h3 className="text-muted-foreground mb-2 text-sm font-semibold">{label}</h3>
      <ul className="flex flex-wrap gap-2">
        {providers.map((provider) => (
          <li key={provider.id}>
            <Image
              src={tmdbImage(provider.logoPath, "w92")}
              alt={provider.name}
              title={provider.name}
              width={48}
              height={48}
              className="rounded-lg ring-1 ring-black/10"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function WhereToWatch({ title }: { title: TitleDetails }) {
  const { region, options } = await loadOptions(title);
  const name = regionName(region);
  return (
    <aside className="bg-card h-fit space-y-4 rounded-xl border p-5">
      <h2 className="text-xl font-bold tracking-tight">Where to watch</h2>
      <RegionSelect region={region} regions={REGIONS} />
      {options === "failed" ? (
        <p className="text-muted-foreground">
          This could not be loaded for {name} right now. Try again in a moment.
        </p>
      ) : options && hasWatchOptions({ watchOptions: options }) ? (
        <>
          <Providers label="Stream" providers={options.stream} />
          <Providers label="Rent" providers={options.rent} />
          <Providers label="Buy" providers={options.buy} />
          <p className="text-muted-foreground text-xs">
            From{" "}
            <a className="underline underline-offset-2" href={options.link}>
              JustWatch
            </a>
            .
          </p>
        </>
      ) : (
        <p className="text-muted-foreground">
          Not available online in {name} yet, according to JustWatch.
        </p>
      )}
    </aside>
  );
}

export function WhereToWatchSkeleton() {
  return <Skeleton className="h-64 rounded-xl" />;
}

/** The title's key facts, with where to watch in the visitor's country. */
export async function RegionalSummary({ title }: { title: TitleDetails }) {
  const { region, options } = await loadOptions(title);
  return options === "failed"
    ? summarize(title)
    : summarize({ ...title, watchOptions: options }, regionName(region));
}
