"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { newInvite, turnOffInvite } from "@/lib/friends/actions";
import { useChange } from "@/components/forms/useChange";

/** Creates, replaces or turns off the invite link. */
export default function InviteControls({ hasInvite }: { hasInvite: boolean }) {
  const { pending, run } = useChange();
  if (!hasInvite) {
    return (
      <Button type="button" size="lg" disabled={pending} onClick={() => run(newInvite)}>
        Print me a ticket
      </Button>
    );
  }
  return (
    <div className="-ml-5 flex flex-wrap">
      <Button
        type="button"
        variant="ghost"
        disabled={pending}
        onClick={() =>
          run(newInvite, () => toast.success("New ticket printed. The old one stopped working."))
        }
      >
        New link
      </Button>
      <Button
        type="button"
        variant="ghost"
        disabled={pending}
        onClick={() => run(turnOffInvite, () => toast.success("Your link is turned off"))}
      >
        Turn off
      </Button>
    </div>
  );
}
