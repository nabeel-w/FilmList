import { cn } from "cn";
import { Lock, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import FriendButton from "@/components/friends/FriendButton";
import UserAvatar from "@/components/profile/UserAvatar";
import ShareButton from "@/components/ShareButton";
import TitleRow from "@/components/titles/TitleRow";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usernameProblem } from "@/lib/auth-rules";
import { COVERS, FRIENDS } from "@/lib/profile/options";
import { getPerson, getProfile } from "@/lib/profile/queries";
import { pageMetadata } from "@/lib/seo/metadata";
import { loadTitles } from "@/lib/watchlist/titles";

type Profile = NonNullable<Awaited<ReturnType<typeof getProfile>>>;

/** Enough for a profile, and it keeps the number of titles to look up small. */
const ROW_LENGTH = 12;

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const { username } = await params;
  const person = usernameProblem(username) ? null : await getPerson(username);
  if (!person) notFound();
  const path = `/u/${person.username}`;
  const title = `${person.name} (@${person.username})`;
  // Never says whether there is a watchlist to see, which would give away a private one.
  const description = `${person.name} is on FilmList. Come and see what is on for movie night.`;
  const metadata = pageMetadata({ title, description, path, index: false });
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      images: [
        {
          url: `/og${path}`,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: `${person.name}'s profile on FilmList`,
        },
      ],
    },
  };
}

async function Row({ heading, items }: { heading: string; items: Profile["items"] }) {
  const loaded = await loadTitles(items.slice(0, ROW_LENGTH));
  const titles = loaded.flatMap(({ title }) => title ?? []);
  if (titles.length === 0) return null;
  return (
    <section>
      <h2 className="mb-4 text-2xl font-bold tracking-tight">{heading}</h2>
      <TitleRow titles={titles} label={heading} />
    </section>
  );
}

function Stats({ items }: { items: Profile["items"] }) {
  const watched = items.filter((item) => item.status === "WATCHED");
  const movies = watched.filter((item) => item.mediaType === "MOVIE").length;
  const stats = [
    { label: "Movies watched", value: movies },
    { label: "TV shows watched", value: watched.length - movies },
    { label: "Up next", value: items.filter((item) => item.status === "PLANNED").length },
  ];
  return (
    <dl className="grid grid-cols-3 gap-3">
      {stats.map(({ label, value }) => (
        <div
          key={label}
          className="bg-card flex flex-col-reverse rounded-2xl border p-4 text-center"
        >
          <dt className="text-muted-foreground text-sm">{label}</dt>
          <dd className="font-display text-3xl font-extrabold sm:text-4xl">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Watchlist({ profile }: { profile: Profile }) {
  const { items, isOwner, person } = profile;
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <Image src={FRIENDS[person.friend].art} alt="" className="h-48 w-auto" />
        <h2 className="mt-4 text-2xl font-bold tracking-tight">Nothing to see here yet</h2>
        <p className="text-muted-foreground mt-2 text-lg">
          {isOwner
            ? "Titles you save will show up here."
            : `${person.name} has not shared any titles.`}
        </p>
      </div>
    );
  }
  const withStatus = (status: Profile["items"][number]["status"]) =>
    items.filter((item) => item.status === status);
  return (
    <div className="space-y-10">
      <Stats items={items} />
      <Suspense fallback={<Skeleton className="h-72 rounded-xl" />}>
        <Row heading="Favourites" items={items.filter((item) => item.favourite)} />
        <Row heading="Watching now" items={withStatus("WATCHING")} />
        <Row heading="Recently watched" items={withStatus("WATCHED")} />
        <Row heading="Up next" items={withStatus("PLANNED")} />
      </Suspense>
    </div>
  );
}

async function ProfileContent({ params }: Pick<PageProps<"/u/[username]">, "params">) {
  const { username } = await params;
  const profile = usernameProblem(username) ? null : await getProfile(username);
  if (!profile) notFound();
  const { person, isOwner, visibility, relation } = profile;

  return (
    <article className="space-y-8">
      <header className="bg-card overflow-hidden rounded-3xl border">
        <div
          className={cn(
            "relative h-32 overflow-hidden bg-linear-to-br sm:h-44",
            COVERS[person.cover].className,
          )}
        >
          <Image
            src={FRIENDS[person.friend].art}
            alt=""
            className="absolute top-3 right-4 h-64 w-auto max-w-none sm:right-10 sm:h-88"
          />
        </div>
        <div className="px-5 pb-6 sm:px-8">
          <UserAvatar
            person={person}
            className="ring-card -mt-12 size-24 ring-4 sm:-mt-16 sm:size-32"
          />
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-3xl font-extrabold tracking-tight break-words sm:text-4xl">
                {person.name}
              </h1>
              <p className="text-muted-foreground font-medium">@{person.username}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {!isOwner && <FriendButton person={person} relation={relation} />}
              <ShareButton path={`/u/${person.username}`} title={`${person.name} on FilmList`} />
              {isOwner && (
                <Button asChild>
                  <Link href="/settings">
                    <Pencil aria-hidden="true" />
                    Edit
                  </Link>
                </Button>
              )}
            </div>
          </div>
          {person.bio && <p className="mt-4 max-w-prose text-lg break-words">{person.bio}</p>}
        </div>
      </header>

      {visibility === "PRIVATE" && (
        <p className="bg-accent text-accent-foreground flex items-center gap-3 rounded-xl p-4">
          <Lock className="size-5 shrink-0" aria-hidden="true" />
          <span>
            Only you can see your watchlist here. You can make it public in{" "}
            <Link href="/settings" className="font-semibold underline underline-offset-4">
              settings
            </Link>
            .
          </span>
        </p>
      )}
      <Watchlist profile={profile} />
    </article>
  );
}

export default function ProfilePage({ params }: PageProps<"/u/[username]">) {
  return (
    <Suspense fallback={<Skeleton className="h-80 rounded-3xl" />}>
      <ProfileContent params={params} />
    </Suspense>
  );
}
