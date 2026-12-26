import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AddFriendForm from "@/components/friends/AddFriendForm";
import FriendActions from "@/components/friends/FriendActions";
import InviteControls from "@/components/friends/InviteControls";
import QrCode from "@/components/friends/QrCode";
import Ticket from "@/components/friends/Ticket";
import UserAvatar from "@/components/profile/UserAvatar";
import ShareButton from "@/components/ShareButton";
import { Skeleton } from "@/components/ui/skeleton";
import { getConnections, type Relation } from "@/lib/friends/store";
import { getInvite } from "@/lib/invites/store";
import { signInHref } from "@/lib/navigation";
import { getPeople, getViewer, type Person } from "@/lib/profile/queries";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Friends",
  description: "Your movie night friends on FilmList.",
  path: "/friends",
  index: false,
});

const expiry = new Intl.DateTimeFormat("en", { day: "numeric", month: "long", timeZone: "UTC" });

async function InviteTicket({ person }: { person: Person }) {
  const invite = await getInvite(person.id);
  if (!invite) {
    return (
      <Ticket person={person} heading="Save someone a seat">
        <p className="mb-5 text-lg">
          Get a link to send to your friends. Whoever accepts it becomes your friend here.
        </p>
        <InviteControls hasInvite={false} />
      </Ticket>
    );
  }
  const path = `/join/${invite.code}`;
  const url = absoluteUrl(path);
  return (
    <Ticket person={person} heading="Save someone a seat">
      <p className="font-display text-xl font-bold break-words sm:text-2xl">{invite.code}</p>
      <p className="text-muted-foreground mt-1">
        Anyone with this link can become your friend until {expiry.format(invite.expiresAt)}.
      </p>
      <div className="mt-5">
        <ShareButton
          path={path}
          title={`${person.name} saved you a seat on FilmList`}
          label="Send the ticket"
          variant="default"
        />
      </div>
      <details className="mt-3">
        <summary className="focus-visible:ring-ring/60 inline-flex min-h-11 cursor-pointer items-center rounded-md text-sm font-semibold outline-none focus-visible:ring-3">
          In the same room? Show a QR code
        </summary>
        <QrCode value={url} label={`QR code for ${url}`} />
      </details>
      <InviteControls hasInvite />
    </Ticket>
  );
}

function People({
  heading,
  people,
  relation,
}: {
  heading: string;
  people: Person[];
  relation: Exclude<Relation, "none">;
}) {
  if (people.length === 0) return null;
  return (
    <section>
      <h2 className="mb-4 text-2xl font-bold tracking-tight">{heading}</h2>
      <ul className="space-y-3">
        {people.map((person) => (
          <li
            key={person.id}
            className="bg-card flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border p-4"
          >
            <UserAvatar person={person} className="size-14" />
            <div className="min-w-0 flex-1 basis-32">
              {person.username ? (
                <Link
                  href={`/u/${person.username}`}
                  className="focus-visible:ring-ring/60 block rounded-md outline-none focus-visible:ring-3"
                >
                  <span className="block truncate font-semibold">{person.name}</span>
                  <span className="text-muted-foreground block truncate text-sm">
                    @{person.username}
                  </span>
                </Link>
              ) : (
                <span className="block truncate font-semibold">{person.name}</span>
              )}
            </div>
            <FriendActions otherId={person.id} name={person.name} relation={relation} />
          </li>
        ))}
      </ul>
    </section>
  );
}

async function Friends() {
  const viewer = await getViewer();
  if (!viewer) redirect(signInHref("/friends"));
  const connections = await getConnections(viewer.id);
  const [received, friends, sent] = await Promise.all([
    getPeople(connections.received),
    getPeople(connections.friends),
    getPeople(connections.sent),
  ]);
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_26rem] lg:gap-10">
      {received.length > 0 && (
        <div className="lg:col-span-2">
          <People heading="Waiting for you" people={received} relation="received" />
        </div>
      )}
      <div className="space-y-8 lg:order-last">
        <InviteTicket person={viewer} />
        <AddFriendForm />
      </div>
      <div className="space-y-9">
        <People heading="Your people" people={friends} relation="friends" />
        <People heading="Requests you sent" people={sent} relation="sent" />
        {received.length + friends.length + sent.length === 0 && (
          <p className="text-muted-foreground text-lg">
            Nobody here yet. Send a ticket or a request, and movie night fills up.
          </p>
        )}
      </div>
    </div>
  );
}

export default function FriendsPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">Friends</h1>
      <Suspense fallback={<Skeleton className="h-112 rounded-3xl" />}>
        <Friends />
      </Suspense>
    </>
  );
}
