"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { changeFriend } from "@/lib/friends/actions";
import type { Relation } from "@/lib/friends/store";
import { useChange } from "./useChange";

interface FriendActionsProps {
  otherId: string;
  name: string;
  relation: Exclude<Relation, "none">;
}

/** What someone can do about a friendship or an open request. */
export default function FriendActions({ otherId, name, relation }: FriendActionsProps) {
  const { pending, run } = useChange();
  const [confirming, setConfirming] = useState(false);

  if (relation === "received") {
    return (
      <div className="flex gap-2">
        <Button
          type="button"
          disabled={pending}
          aria-label={`Accept ${name}`}
          onClick={() =>
            run(
              () => changeFriend("accept", otherId),
              () => toast.success(`You and ${name} are friends now!`),
            )
          }
        >
          <Check aria-hidden="true" />
          Accept
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={pending}
          aria-label={`Decline ${name}`}
          onClick={() => run(() => changeFriend("drop", otherId))}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
    );
  }

  if (relation === "sent") {
    return (
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        aria-label={`Cancel the request to ${name}`}
        onClick={() => run(() => changeFriend("drop", otherId))}
      >
        Cancel request
      </Button>
    );
  }

  return confirming ? (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        autoFocus
        className="bg-destructive hover:bg-destructive/85"
        disabled={pending}
        onClick={() => run(() => changeFriend("remove", otherId))}
      >
        Remove friend
      </Button>
      <Button type="button" variant="ghost" onClick={() => setConfirming(false)}>
        Keep
      </Button>
    </div>
  ) : (
    <Button
      type="button"
      variant="ghost"
      aria-label={`Remove ${name} from your friends`}
      onClick={() => setConfirming(true)}
    >
      Remove
    </Button>
  );
}
