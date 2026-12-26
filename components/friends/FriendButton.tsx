"use client";

import { UserRoundPlus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { addFriend } from "@/lib/friends/actions";
import type { Relation } from "@/lib/friends/store";
import { signInHref } from "@/lib/navigation";
import type { Person } from "@/lib/profile/queries";
import FriendActions from "./FriendActions";
import { useChange } from "@/components/forms/useChange";

interface FriendButtonProps {
  person: Pick<Person, "id" | "name" | "username">;
  /** Null for visitors who are not signed in. */
  relation: Relation | null;
}

/** On someone's profile. */
export default function FriendButton({ person, relation }: FriendButtonProps) {
  const { pending, run } = useChange();
  const { id, name, username } = person;
  if (relation && relation !== "none") {
    return <FriendActions otherId={id} name={name} relation={relation} />;
  }

  const content = (
    <>
      <UserRoundPlus aria-hidden="true" />
      Add friend
    </>
  );
  return relation === null ? (
    <Button asChild>
      <Link href={signInHref(`/u/${username}`)}>{content}</Link>
    </Button>
  ) : (
    <Button
      type="button"
      disabled={pending}
      onClick={() =>
        run(
          () => addFriend(username ?? ""),
          () => toast.success(`Request sent to ${name}`),
        )
      }
    >
      {content}
    </Button>
  );
}
