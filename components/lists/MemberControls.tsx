"use client";

import { toast } from "sonner";
import ConfirmButton from "@/components/forms/ConfirmButton";
import { useChange } from "@/components/forms/useChange";
import { Button } from "@/components/ui/button";
import { changeMember } from "@/lib/lists/actions";
import type { GuestRole } from "@/lib/lists/rules";
import RoleSelect from "./RoleSelect";

interface MemberControlsProps {
  listId: string;
  person: { id: string; name: string };
  /** Null for a friend who is not on the list yet. */
  role: GuestRole | null;
}

/** What the owner can do about one person. */
export default function MemberControls({ listId, person, role }: MemberControlsProps) {
  const { pending, run } = useChange();
  const { id: userId, name } = person;

  if (role === null) {
    return (
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        aria-label={`Add ${name} to the list`}
        onClick={() =>
          run(
            () => changeMember(listId, { change: "add", userId, role: "EDITOR" }),
            () => toast.success(`${name} is on the list`),
          )
        }
      >
        Add
      </Button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <RoleSelect
        aria-label={`What ${name} can do`}
        value={role}
        disabled={pending}
        onChange={(next) => run(() => changeMember(listId, { change: "role", userId, role: next }))}
      />
      <ConfirmButton
        label="Make owner"
        description={`Make ${name} the owner`}
        confirmLabel="Hand over the list"
        note={`${name} will manage this list, and you will only be able to add titles.`}
        disabled={pending}
        onConfirm={() =>
          run(
            () => changeMember(listId, { change: "transfer", userId }),
            () => toast.success(`${name} owns the list now`),
          )
        }
      />
      <ConfirmButton
        label="Remove"
        description={`Remove ${name} from the list`}
        confirmLabel="Remove from list"
        disabled={pending}
        onConfirm={() => run(() => changeMember(listId, { change: "remove", userId }))}
      />
    </div>
  );
}
