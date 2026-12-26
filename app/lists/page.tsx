import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Notice from "@/components/layout/Notice";
import ListCover from "@/components/lists/ListCover";
import UserAvatar from "@/components/profile/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { getLists } from "@/lib/lists/store";
import { signInHref } from "@/lib/navigation";
import { getPeople } from "@/lib/profile/queries";
import { pageMetadata } from "@/lib/seo/metadata";
import movieNight from "@/public/characters/movie-night.webp";

export const metadata: Metadata = pageMetadata({
  title: "Lists",
  description: "Lists you keep with your friends on FilmList.",
  path: "/lists",
  index: false,
});

const FACES = 4;

async function Lists() {
  const user = await getCurrentUser();
  if (!user) redirect(signInHref("/lists"));
  const lists = await getLists(user.id);
  if (lists.length === 0) {
    return (
      <Notice
        image={movieNight}
        heading={<h2>Better together</h2>}
        text="Start a list, invite your friends, and stop scrolling for an hour every Friday."
      >
        <Button asChild size="lg">
          <Link href="/lists/new">Start a list</Link>
        </Button>
      </Notice>
    );
  }

  const memberIds = new Set(lists.flatMap((list) => list.members.map((member) => member.userId)));
  const people = new Map((await getPeople([...memberIds])).map((person) => [person.id, person]));
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {lists.map((list) => (
        <li key={list.id}>
          <Link
            href={`/lists/${list.id}`}
            className="bg-card focus-visible:ring-ring/60 block overflow-hidden rounded-2xl border outline-none focus-visible:ring-3"
          >
            <ListCover list={list} />
            <div className="p-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="truncate text-xl font-bold tracking-tight">{list.name}</h2>
                {list.isNew && <Badge className="bg-brand-strong">New</Badge>}
              </div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-muted-foreground">
                  {list.titleCount} {list.titleCount === 1 ? "title" : "titles"}
                  <span className="sr-only">
                    , {list.members.length} {list.members.length === 1 ? "member" : "members"}
                  </span>
                </p>
                <div className="flex -space-x-2">
                  {list.members.slice(0, FACES).map(({ userId }) => {
                    const person = people.get(userId);
                    return (
                      person && (
                        <UserAvatar
                          key={userId}
                          person={person}
                          className="ring-card size-8 ring-2"
                        />
                      )
                    );
                  })}
                </div>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function ListsPage() {
  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Lists</h1>
        <Button asChild>
          <Link href="/lists/new">
            <Plus aria-hidden="true" />
            New list
          </Link>
        </Button>
      </div>
      <Suspense fallback={<Skeleton className="h-72 rounded-2xl" />}>
        <Lists />
      </Suspense>
    </>
  );
}
