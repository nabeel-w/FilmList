"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ConfirmButton from "@/components/forms/ConfirmButton";
import { useChange } from "@/components/forms/useChange";
import { deleteList, leaveList } from "@/lib/lists/actions";

interface LeaveOrDeleteProps {
  list: { id: string; name: string };
  isOwner: boolean;
}

/** Owners delete a list, everyone else leaves it. */
export default function LeaveOrDelete({ list, isOwner }: LeaveOrDeleteProps) {
  const { pending, run } = useChange();
  const router = useRouter();
  return (
    <ConfirmButton
      label={isOwner ? "Delete this list" : "Leave this list"}
      confirmLabel={isOwner ? "Delete for everyone" : "Leave the list"}
      note={
        isOwner
          ? "This deletes the list, its titles and its cover for every member. It cannot be undone."
          : "The titles you added stay. You need a new invitation to come back."
      }
      disabled={pending}
      onConfirm={() =>
        run(
          () => (isOwner ? deleteList(list.id) : leaveList(list.id)),
          () => {
            toast.success(isOwner ? `“${list.name}” is deleted` : `You left “${list.name}”`);
            router.replace("/lists");
            router.refresh();
          },
        )
      }
    />
  );
}
