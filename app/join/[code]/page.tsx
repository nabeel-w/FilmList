import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AcceptInvite from "@/components/invites/AcceptInvite";
import Ticket from "@/components/invites/Ticket";
import Notice from "@/components/layout/Notice";
import UserAvatar from "@/components/profile/UserAvatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { getRelation } from "@/lib/friends/store";
import { openInvite } from "@/lib/invites/queries";
import { isMember } from "@/lib/lists/store";
import { signInHref } from "@/lib/navigation";
import { pageMetadata } from "@/lib/seo/metadata";
import soda from "@/public/characters/soda.webp";

export async function generateMetadata({ params }: PageProps<"/join/[code]">): Promise<Metadata> {
  const { code } = await params;
  const invite = await openInvite(code);
  const metadata = pageMetadata({
    title: invite?.heading ?? "Invitation",
    description: "Join your friends on FilmList and decide what to watch, together.",
    path: `/join/${invite?.code ?? ""}`,
    index: false,
  });
  if (!invite) return metadata;
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      images: [
        {
          url: `/og/join/${invite.code}`,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: `An invitation to FilmList from ${invite.inviter.name}`,
        },
      ],
    },
  };
}

async function Invitation({ params }: Pick<PageProps<"/join/[code]">, "params">) {
  const { code } = await params;
  const [invite, user] = await Promise.all([openInvite(code), getCurrentUser()]);
  if (!invite) {
    return (
      <Notice
        image={soda}
        heading={<h1>This ticket has expired</h1>}
        text="Invitations work for 7 days, or until they are replaced. Ask your friend for a new one."
      >
        <Button asChild size="lg">
          <Link href="/">Look around</Link>
        </Button>
      </Notice>
    );
  }

  const { inviter, list } = invite;
  const isOwn = user?.id === inviter.id;
  const accepted =
    user !== null &&
    (list
      ? await isMember(user.id, list.id)
      : (await getRelation(user.id, inviter.id)) === "friends");
  const path = `/join/${invite.code}`;
  return (
    <Ticket look={invite.look} heading={<h1>{invite.heading}</h1>}>
      <div className="flex items-center gap-4">
        <UserAvatar person={inviter} className="size-14" />
        <p className="text-lg">
          {isOwn
            ? "This is what your friends see when they open your link."
            : list
              ? accepted
                ? "You are already on this list. See you at movie night!"
                : `${inviter.name} keeps this list on FilmList and wants you on it.`
              : accepted
                ? `You and ${inviter.name} are already friends. See you at movie night!`
                : "Become friends on FilmList and decide what to watch, together."}
        </p>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        {isOwn || accepted ? (
          <Button asChild size="lg">
            <Link href={list ? `/lists/${list.id}` : "/friends"}>
              {list ? "Open the list" : "Your friends"}
            </Link>
          </Button>
        ) : user ? (
          <AcceptInvite code={invite.code} />
        ) : (
          <>
            <Button asChild size="lg">
              <Link href={`/sign-up?${new URLSearchParams({ next: path })}`}>Join for free</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={signInHref(path)}>I have an account</Link>
            </Button>
          </>
        )}
      </div>
    </Ticket>
  );
}

export default function JoinPage({ params }: PageProps<"/join/[code]">) {
  return (
    <div className="mx-auto max-w-xl py-2 sm:py-8">
      <Suspense fallback={<Skeleton className="h-96 rounded-3xl" />}>
        <Invitation params={params} />
      </Suspense>
    </div>
  );
}
