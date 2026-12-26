import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import TicketLink from "@/components/invites/TicketLink";
import CoverForm from "@/components/lists/CoverForm";
import LeaveOrDelete from "@/components/lists/LeaveOrDelete";
import ListForm from "@/components/lists/ListForm";
import ListInviteControls from "@/components/lists/ListInviteControls";
import MemberControls from "@/components/lists/MemberControls";
import UserAvatar from "@/components/profile/UserAvatar";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { getConnections } from "@/lib/friends/store";
import { loadList } from "@/lib/lists/queries";
import { ROLE_LABELS, type GuestRole } from "@/lib/lists/rules";
import { signInHref } from "@/lib/navigation";
import { getPeople, type Person } from "@/lib/profile/queries";
import { pageMetadata } from "@/lib/seo/metadata";
import { uploadsEnabled } from "@/lib/storage";

export const metadata: Metadata = pageMetadata({
  title: "Edit list",
  description: "Change a list, its cover and who is on it.",
  path: "/lists",
  index: false,
});

function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="bg-card rounded-2xl border p-5 sm:p-7">
      <h2 className="mb-5 text-2xl font-bold tracking-tight">{heading}</h2>
      {children}
    </section>
  );
}

function PersonRow({ person, children }: { person: Person; children: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <UserAvatar person={person} className="size-11" />
      <span className="min-w-0 flex-1 basis-28 truncate font-semibold">{person.name}</span>
      {children}
    </li>
  );
}

async function EditList({ params }: Pick<PageProps<"/lists/[id]/edit">, "params">) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(signInHref(`/lists/${id}/edit`));
  const list = await loadList(id);
  if (!list || list.role !== "OWNER") notFound();

  const memberIds = new Set(list.members.map((member) => member.userId));
  const { friends } = await getConnections(user.id);
  const others = await getPeople(friends.filter((friend) => !memberIds.has(friend)));
  const { name, description, friend, cover, coverPath, invite } = list;

  return (
    <div className="space-y-5">
      <Link
        href={`/lists/${id}`}
        className="focus-visible:ring-ring/60 inline-flex min-h-11 items-center gap-2 rounded-md font-semibold outline-none focus-visible:ring-3"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to {name}
      </Link>

      <Section heading="Ticket">
        {invite ? (
          <TicketLink
            code={invite.code}
            expiresAt={invite.expiresAt}
            effect="join this list"
            message={`You are invited to “${name}” on FilmList`}
          />
        ) : (
          <p className="text-lg">Get a link that lets people join this list.</p>
        )}
        <ListInviteControls listId={id} role={invite ? (invite.role as GuestRole) : null} />
      </Section>

      <Section heading="Members">
        <ul className="divide-y">
          {list.members.map(({ userId, role }) => {
            const person = list.people.get(userId);
            if (!person) return null;
            return (
              <PersonRow key={userId} person={person}>
                {role === "OWNER" ? (
                  <span className="text-muted-foreground text-sm">{ROLE_LABELS.OWNER}</span>
                ) : (
                  <MemberControls
                    listId={id}
                    person={{ id: userId, name: person.name }}
                    role={role}
                  />
                )}
              </PersonRow>
            );
          })}
        </ul>
        {others.length > 0 && (
          <>
            <h3 className="mt-6 font-semibold">Add your friends</h3>
            <ul className="divide-y">
              {others.map((person) => (
                <PersonRow key={person.id} person={person}>
                  <MemberControls
                    listId={id}
                    person={{ id: person.id, name: person.name }}
                    role={null}
                  />
                </PersonRow>
              ))}
            </ul>
          </>
        )}
      </Section>

      <Section heading="Cover">
        <CoverForm list={{ id, coverPath, friend, cover }} uploadsEnabled={uploadsEnabled()} />
      </Section>

      <Section heading="Details">
        <ListForm list={{ id, name, description, friend, cover }} />
      </Section>

      <LeaveOrDelete list={{ id, name }} isOwner />
    </div>
  );
}

export default function EditListPage({ params }: PageProps<"/lists/[id]/edit">) {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="sr-only">Edit list</h1>
      <Suspense fallback={<Skeleton className="h-112 rounded-2xl" />}>
        <EditList params={params} />
      </Suspense>
    </div>
  );
}
