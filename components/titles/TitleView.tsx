import { ExternalLink, Play, Star, UserRound } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import JsonLd from "@/components/JsonLd";
import ScrollRow from "@/components/ScrollRow";
import AddToList from "@/components/lists/AddToList";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, formatRating, formatRuntime, tmdbImage, yearOf } from "@/lib/format";
import { getListsForTitle } from "@/lib/lists/store";
import { DEFAULT_REGION, DEFAULT_REGION_NAME } from "@/lib/region";
import { titleStructuredData } from "@/lib/seo/structured-data";
import { summarize } from "@/lib/seo/summary";
import { getTitle } from "@/lib/tmdb";
import type { MediaType, TitleDetails, WatchProvider } from "@/lib/tmdb/types";
import TitleRow from "./TitleRow";
import WatchlistButton from "./WatchlistButton";

export async function loadTitle(mediaType: MediaType, id: string) {
  if (!/^[1-9]\d{0,9}$/.test(id)) notFound();
  return (await getTitle(mediaType, Number(id), DEFAULT_REGION)) ?? notFound();
}

async function WatchlistControl({ mediaType, id }: { mediaType: MediaType; id: number }) {
  const user = await getCurrentUser();
  const title = { mediaType: mediaType === "movie" ? "MOVIE" : "TV", tmdbId: id } as const;
  const [saved, lists] = user
    ? await Promise.all([
        db().watchlistItem.findUnique({
          where: { userId_mediaType_tmdbId: { userId: user.id, ...title } },
        }),
        getListsForTitle(user.id, title),
      ])
    : [null, []];
  return (
    <div className="flex flex-wrap gap-3">
      <WatchlistButton title={{ mediaType, id }} saved={Boolean(saved)} signedIn={Boolean(user)} />
      {user && <AddToList title={{ mediaType, id }} lists={lists} />}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-2xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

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

function WhereToWatch({ options }: { options: TitleDetails["watchOptions"] }) {
  return (
    <aside className="bg-card h-fit space-y-4 rounded-xl border p-5">
      <h2 className="text-xl font-bold tracking-tight">Where to watch</h2>
      {options ? (
        <>
          <Providers label="Stream" providers={options.stream} />
          <Providers label="Rent" providers={options.rent} />
          <Providers label="Buy" providers={options.buy} />
          <p className="text-muted-foreground text-xs">
            In {DEFAULT_REGION_NAME}, from{" "}
            <a className="underline underline-offset-2" href={options.link}>
              JustWatch
            </a>
            .
          </p>
        </>
      ) : (
        <p className="text-muted-foreground">Not available online in {DEFAULT_REGION_NAME} yet.</p>
      )}
    </aside>
  );
}

function Hero({ title }: { title: TitleDetails }) {
  const art = title.backdropPath ?? title.posterPath;
  if (!art) return null;
  return (
    <div className="bg-muted relative -mx-4 -mt-6 aspect-video overflow-hidden sm:mx-0 sm:mt-0 sm:aspect-21/9 sm:rounded-xl">
      <Image
        src={tmdbImage(art, "w1280")}
        alt=""
        fill
        preload
        sizes="(min-width: 1280px) 1216px, 100vw"
        className="object-cover object-[center_25%]"
      />
      <div className="from-background absolute inset-0 bg-linear-to-t via-transparent sm:from-black/40" />
    </div>
  );
}

export default async function TitleView({ mediaType, id }: { mediaType: MediaType; id: string }) {
  const title = await loadTitle(mediaType, id);
  const { show } = title;
  const rating = formatRating(title.rating);
  const facts = [
    show ? "TV show" : "Movie",
    yearOf(title.date),
    title.certification,
    formatRuntime(title.runtimeMinutes),
    show && `${show.seasonCount} ${show.seasonCount === 1 ? "season" : "seasons"}`,
    title.language,
    title.status !== "Released" && title.status,
  ].filter(Boolean);

  return (
    <article className="space-y-10">
      <JsonLd data={titleStructuredData(title)} />
      <Hero title={title} />

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:gap-12">
        <div className="flex gap-6">
          {title.posterPath && (
            <Image
              src={tmdbImage(title.posterPath, "w342")}
              alt={`${title.name} poster`}
              width={342}
              height={513}
              className="ring-background relative -mt-28 hidden w-52 self-start rounded-lg shadow-xl ring-4 md:block"
            />
          )}
          <div className="min-w-0 flex-1 space-y-4">
            <div>
              <h1 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">
                {title.name}
              </h1>
              {title.tagline && (
                <p className="text-muted-foreground mt-2 italic">{title.tagline}</p>
              )}
            </div>
            <p className="text-muted-foreground font-medium">{facts.join(" · ")}</p>
            {rating && (
              <p className="flex items-center gap-2">
                <Star className="size-5 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span className="text-lg font-bold">{rating}</span>
                <span className="text-muted-foreground text-sm">
                  out of 10, from {title.voteCount.toLocaleString("en-US")}{" "}
                  {title.voteCount === 1 ? "vote" : "votes"}
                </span>
              </p>
            )}
            {title.genres.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label="Genres">
                {title.genres.map((genre) => (
                  <li key={genre}>
                    <Badge variant="secondary" className="px-3 py-1 text-sm">
                      {genre}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-3 pt-1">
              <Suspense fallback={<Skeleton className="h-12 w-48 rounded-full" />}>
                <WatchlistControl mediaType={mediaType} id={title.id} />
              </Suspense>
              {title.trailerKey && (
                <Button asChild variant="outline" size="lg">
                  <a
                    href={`https://www.youtube.com/watch?v=${title.trailerKey}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Play aria-hidden="true" />
                    Trailer
                    <ExternalLink className="opacity-60" aria-hidden="true" />
                    <span className="sr-only">(opens YouTube in a new tab)</span>
                  </a>
                </Button>
              )}
            </div>
            {title.overview && (
              <p className="max-w-prose text-lg leading-relaxed">{title.overview}</p>
            )}
            {title.makers.length > 0 && (
              <p>
                <span className="text-muted-foreground">{show ? "Created by" : "Directed by"}</span>{" "}
                <span className="font-semibold">{title.makers.join(", ")}</span>
              </p>
            )}
            <p className="text-muted-foreground max-w-prose border-l-2 pl-4">{summarize(title)}</p>
          </div>
        </div>
        <WhereToWatch options={title.watchOptions} />
      </div>

      {title.cast.length > 0 && (
        <Section title="Cast">
          <ScrollRow label="Cast" className="gap-4">
            {title.cast.map((member) => (
              <li key={member.id} className="w-28 shrink-0 snap-start sm:w-32">
                <div className="bg-muted relative aspect-square overflow-hidden rounded-full">
                  {member.photoPath ? (
                    <Image
                      src={tmdbImage(member.photoPath, "w185")}
                      alt=""
                      fill
                      sizes="128px"
                      className="object-cover"
                    />
                  ) : (
                    <UserRound
                      className="text-muted-foreground absolute inset-0 m-auto size-10"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <p className="mt-2 text-center text-sm font-semibold">{member.name}</p>
                {member.role && (
                  <p className="text-muted-foreground line-clamp-2 text-center text-sm">
                    {member.role}
                  </p>
                )}
              </li>
            ))}
          </ScrollRow>
        </Section>
      )}

      {show && show.seasons.length > 0 && (
        <Section title="Seasons">
          {show.nextEpisode && (
            <p className="bg-accent text-accent-foreground mb-4 rounded-md p-3">
              Next episode: season {show.nextEpisode.season}, episode {show.nextEpisode.episode}, on{" "}
              {formatDate(show.nextEpisode.date)}
            </p>
          )}
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {show.seasons.map((season) => (
              <li key={season.id} className="bg-card flex items-center gap-4 rounded-lg border p-3">
                <div className="bg-muted relative h-20 w-14 shrink-0 overflow-hidden rounded-md">
                  {season.posterPath && (
                    <Image
                      src={tmdbImage(season.posterPath, "w92")}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold">{season.name}</h3>
                  <p className="text-muted-foreground text-sm">
                    {[
                      `${season.episodeCount} ${season.episodeCount === 1 ? "episode" : "episodes"}`,
                      yearOf(season.date),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {title.recommendations.length > 0 && (
        <Section title="You might also like">
          <TitleRow titles={title.recommendations} label="Recommendations" />
        </Section>
      )}
    </article>
  );
}
