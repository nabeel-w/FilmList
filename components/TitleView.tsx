import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatRating, formatRuntime, tmdbImage, yearOf } from "@/lib/format";
import { DEFAULT_REGION } from "@/lib/region";
import { getTitle } from "@/lib/tmdb";
import type { MediaType, WatchProvider } from "@/lib/tmdb/types";
import TitleGrid from "./TitleGrid";
import WatchlistButton from "./WatchlistButton";

export async function loadTitle(mediaType: MediaType, id: string) {
  if (!/^[1-9]\d{0,9}$/.test(id)) notFound();
  return (await getTitle(mediaType, Number(id), DEFAULT_REGION)) ?? notFound();
}

async function WatchlistControl({ mediaType, id }: { mediaType: MediaType; id: number }) {
  const user = await getCurrentUser();
  const saved =
    user &&
    (await db().watchlistItem.findUnique({
      where: {
        userId_mediaType_tmdbId: {
          userId: user.id,
          mediaType: mediaType === "movie" ? "MOVIE" : "TV",
          tmdbId: id,
        },
      },
    }));
  return <WatchlistButton title={{ mediaType, id }} saved={Boolean(saved)} />;
}

function Providers({ label, providers }: { label: string; providers: WatchProvider[] }) {
  if (providers.length === 0) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-600">{label}</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {providers.map((provider) => (
          <li key={provider.id}>
            <Image
              src={tmdbImage(provider.logoPath, "w92")}
              alt={provider.name}
              title={provider.name}
              width={44}
              height={44}
              className="rounded-lg"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function TitleView({ mediaType, id }: { mediaType: MediaType; id: string }) {
  const title = await loadTitle(mediaType, id);
  const { show, watchOptions } = title;
  const facts = [
    yearOf(title.date),
    title.certification,
    formatRuntime(title.runtimeMinutes),
    show && `${show.seasonCount} ${show.seasonCount === 1 ? "season" : "seasons"}`,
    title.language,
    title.status,
  ].filter(Boolean);
  const rating = formatRating(title.rating);

  return (
    <article className="w-full space-y-10 pb-12">
      <div className="grid gap-6 rounded-lg bg-white p-4 shadow sm:grid-cols-[minmax(0,1fr)_2fr] sm:p-8">
        {title.posterPath && (
          <Image
            src={tmdbImage(title.posterPath, "w500")}
            alt={`${title.name} poster`}
            width={500}
            height={750}
            preload
            className="mx-auto w-2/3 rounded shadow-lg sm:w-full"
          />
        )}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">{title.name}</h1>
          {title.tagline && <p className="italic text-gray-600">{title.tagline}</p>}
          <p className="text-gray-600">{facts.join(" · ")}</p>
          {rating && (
            <p className="font-semibold">
              {rating} / 10{" "}
              <span className="font-normal text-gray-600">
                from {title.voteCount.toLocaleString("en-US")} votes
              </span>
            </p>
          )}
          <p className="text-gray-600">{title.genres.join(", ")}</p>
          {title.overview && <p className="text-lg text-gray-700">{title.overview}</p>}
          {title.makers.length > 0 && (
            <p>
              <span className="font-semibold">{show ? "Created by" : "Directed by"}</span>{" "}
              {title.makers.join(", ")}
            </p>
          )}
          <Suspense fallback={<div className="h-9 w-40 animate-pulse rounded-full bg-gray-200" />}>
            <WatchlistControl mediaType={mediaType} id={title.id} />
          </Suspense>
          {title.trailerKey && (
            <a
              className="inline-block underline"
              href={`https://www.youtube.com/watch?v=${title.trailerKey}`}
              target="_blank"
              rel="noreferrer"
            >
              Watch the trailer
            </a>
          )}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold">Where to watch</h2>
            {watchOptions ? (
              <>
                <Providers label="Stream" providers={watchOptions.stream} />
                <Providers label="Rent" providers={watchOptions.rent} />
                <Providers label="Buy" providers={watchOptions.buy} />
                <p className="text-xs text-gray-600">Availability in India, from JustWatch.</p>
              </>
            ) : (
              <p>Not available online in India yet.</p>
            )}
          </section>
        </div>
      </div>

      {title.cast.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-semibold">Cast</h2>
          <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {title.cast.map((member) => (
              <li key={member.id}>
                <span className="font-semibold">{member.name}</span>
                {member.role && <span className="text-gray-600"> as {member.role}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {show && show.seasons.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-semibold">Seasons</h2>
          {show.nextEpisode && (
            <p className="mb-3">
              Next episode: S{show.nextEpisode.season} E{show.nextEpisode.episode} on{" "}
              {show.nextEpisode.date}
            </p>
          )}
          <ul className="grid gap-2 sm:grid-cols-2">
            {show.seasons.map((season) => (
              <li key={season.id}>
                <span className="font-semibold">{season.name}</span>{" "}
                <span className="text-gray-600">
                  {[`${season.episodeCount} episodes`, yearOf(season.date)]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {title.recommendations.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-semibold">You might also like</h2>
          <TitleGrid titles={title.recommendations.slice(0, 10)} />
        </section>
      )}
    </article>
  );
}
