"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { acceptInvite } from "@/lib/friends/actions";
import { useChange } from "./useChange";

export default function AcceptInvite({ code, name }: { code: string; name: string }) {
  const { pending, run } = useChange();
  const router = useRouter();
  return (
    <Button
      type="button"
      size="lg"
      disabled={pending}
      onClick={() =>
        run(
          () => acceptInvite(code),
          () => {
            toast.success(`You and ${name} are friends now!`);
            router.push("/friends");
          },
        )
      }
    >
      {pending ? "Finding your seat…" : "Take my seat"}
    </Button>
  );
}
