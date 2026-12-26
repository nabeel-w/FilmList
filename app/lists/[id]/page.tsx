import { Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import Notice from "@/components/layout/Notice";
import LeaveOrDelete from "@/components/lists/LeaveOrDelete";
import ListCover from "@/components/lists/ListCover";
import MarkSeen from "@/components/lists/MarkSeen";
import RemoveTitle from "@/components/lists/RemoveTitle";
import UserAvatar from "@/components/profile/UserAvatar";
import TitleCard from "@/components/titles/TitleCard";
import { TITLE_GRID, TitleGridSkeleton } from "@/components/titles/TitleGrid";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { loadList, type LoadedList } from "@/lib/lists/queries";
import { canEdit } from "@/lib/lists/rules";
import { signInHref } from "@/lib/navigation";
import { FRIENDS } from "@/lib/profile/options";
import { pageMetadata } from "@/lib/seo/metadata";
import { loadTitles } from "@/lib/watchlist/titles";

export async function generateMetadata({ params }: PageProps<"/lists/[id]">): Promise<Metadata> {
  const { id } = await params;
  const list = await loadList(id);
  return pageMetadata({
    title: list?.name ?? "List",
    description: "A shared list on FilmList.",
    path: `/lists/${id}`,
    index: false,
  });
}

async function Titles({ list }: { list: LoadedList }) {
  const editable = canEdit(list.role);
  if (list.items.length === 0) {
    return (
      <Notice
        image={FRIENDS[list.friend].art}
        heading={<h2>Nothing on the list yet</h2>}
        text={
          editable
            ? "Find a movie or show, then choose “Add to list” on its page."
            : "Titles show up here as soon as someone adds one."
        }
      >
        {editable && (
          <Button asChild size="lg">
            <Link href="/search">Find the first one</Link>
          </Button>
        )}
      </Notice>
    );
  }

  const loaded = await loadTitles(list.items);
  const missing = loaded.filter(({ title }) => !title).length;
  return (
    <>
      {missing > 0 && (
        <p role="status" className="bg-accent text-accent-foreground mb-5 rounded-md p-3">
          {missing} {missing === 1 ? "title" : "titles"} could not be loaded right now.
        </p>
      )}
      <ul className={TITLE_GRID}>
        {loaded.map(({ item, title }) => {
          if (!title) return null;
          const adder = item.addedById ? list.people.get(item.addedById) : undefined;
          return (
            <li key={item.id}>
              <div className="relative">
                <TitleCard title={title} />
                {editable && (
                  <RemoveTitle
                    listId={list.id}
                    title={{ mediaType: title.mediaType, id: title.id }}
                    name={title.name}
                  />
                )}
              </div>
              {adder && (
                <p className="text-muted-foreground mt-1.5 flex items-center gap-2 text-sm">
                  <UserAvatar person={adder} className="size-6" />
                  <span className="truncate">
                    <span className="sr-only">Added by </span>
                    {adder.id === list.viewerId ? "You" : adder.name}
                  </span>
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

async function ListContent({ params }: Pick<PageProps<"/lists/[id]">, "params">) {
  const { id } = await params;
  if (!(await getCurrentUser())) redirect(signInHref(`/lists/${id}`));
  const list = await loadList(id);
  if (!list) notFound();
  const isOwner = list.role === "OWNER";
  const members = list.members.flatMap(({ userId }) => list.people.get(userId) ?? []);

  return (
    <article className="space-y-8">
      {list.isNew && <MarkSeen listId={list.id} />}
      <header className="bg-card overflow-hidden rounded-3xl border md:flex">
        <ListCover list={list} className="md:w-96 md:shrink-0 lg:w-md" />
        <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-7">
          <h1 className="text-3xl font-extrabold tracking-tight break-words sm:text-4xl">
            {list.name}
          </h1>
          {list.description && (
            <p className="mt-2 text-lg break-words whitespace-pre-line">{list.description}</p>
          )}
          <ul aria-label="Members" className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
            {members.map((person) => (
              <li
                key={person.id}
                className="flex max-w-full items-center gap-2 text-sm font-medium"
              >
                <UserAvatar person={person} className="size-8" />
                <span className="truncate">{person.name}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-5">
            {isOwner ? (
              <Button asChild>
                <Link href={`/lists/${list.id}/edit`}>
                  <Pencil aria-hidden="true" />
                  Invite and edit
                </Link>
              </Button>
            ) : (
              <div className="-ml-5">
                <LeaveOrDelete list={{ id: list.id, name: list.name }} isOwner={false} />
              </div>
            )}
          </div>
        </div>
      </header>
      <Suspense fallback={<TitleGridSkeleton />}>
        <Titles list={list} />
      </Suspense>
    </article>
  );
}

export default function ListPage({ params }: PageProps<"/lists/[id]">) {
  return (
    <Suspense fallback={<TitleGridSkeleton />}>
      <ListContent params={params} />
    </Suspense>
  );
}
