"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useChange } from "@/components/forms/useChange";
import { Button } from "@/components/ui/button";
import { setListInvite } from "@/lib/lists/actions";
import type { GuestRole } from "@/lib/lists/rules";
import RoleSelect from "./RoleSelect";

/** Creates, replaces or turns off the list's link. */
export default function ListInviteControls(props: { listId: string; role: GuestRole | null }) {
  const { listId, role } = props;
  const { pending, run } = useChange();
  const [wanted, setWanted] = useState<GuestRole>(role ?? "EDITOR");
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <RoleSelect
        aria-label="What people who join can do"
        value={wanted}
        disabled={pending}
        onChange={setWanted}
      />
      <Button
        type="button"
        variant={role ? "outline" : "default"}
        disabled={pending}
        onClick={() =>
          run(
            () => setListInvite(listId, wanted),
            () => {
              if (role) toast.success("New ticket printed. The old one stopped working.");
            },
          )
        }
      >
        {role ? "New link" : "Print a ticket"}
      </Button>
      {role && (
        <Button
          type="button"
          variant="ghost"
          disabled={pending}
          onClick={() =>
            run(
              () => setListInvite(listId, null),
              () => toast.success("The link is turned off"),
            )
          }
        >
          Turn off
        </Button>
      )}
    </div>
  );
}
