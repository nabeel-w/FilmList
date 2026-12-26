"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { acceptInvite } from "@/lib/friends/actions";
import { useChange } from "@/components/forms/useChange";

export default function AcceptInvite({ code }: { code: string }) {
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
          ({ message, href }) => {
            toast.success(message);
            router.push(href);
          },
        )
      }
    >
      {pending ? "Finding your seat…" : "Take my seat"}
    </Button>
  );
}
