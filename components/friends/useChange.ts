"use client";

import { useTransition } from "react";
import { toast } from "sonner";

type Result = { ok: true } | { ok: false; error: string };

/** Runs a server action and reports what went wrong, if anything. */
export function useChange() {
  const [pending, startTransition] = useTransition();
  function run<Success extends { ok: true }>(
    action: () => Promise<Success | Extract<Result, { ok: false }>>,
    onSuccess?: (result: Success) => void,
  ) {
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) onSuccess?.(result);
        else toast.error(result.error);
      } catch {
        toast.error("That did not work, please try again");
      }
    });
  }
  return { pending, run };
}
