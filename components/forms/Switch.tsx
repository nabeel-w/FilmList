"use client";

import { useId, useOptimistic, type ReactNode } from "react";
import { useChange } from "./useChange";

interface SwitchProps {
  label: string;
  checked: boolean;
  /** Explains the current state. */
  note: (checked: boolean) => ReactNode;
  save: (checked: boolean) => Promise<{ ok: true } | { ok: false; error?: string }>;
}

/** A setting that is saved at once, and goes back if that fails. */
export default function Switch({ label, checked, note, save }: SwitchProps) {
  const id = useId();
  const { pending, run } = useChange();
  const [shown, setShown] = useOptimistic(checked);
  return (
    <div className="flex items-center justify-between gap-5">
      <div>
        <p id={`${id}-label`} className="font-semibold">
          {label}
        </p>
        <p id={`${id}-note`} className="text-muted-foreground mt-1 text-sm">
          {note(shown)}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={shown}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-note`}
        disabled={pending}
        onClick={() =>
          run(() => {
            setShown(!shown);
            return save(!shown).then((result) =>
              result.ok ? result : { ok: false, error: result.error ?? "That did not work" },
            );
          })
        }
        className="group focus-visible:ring-ring/60 flex h-11 shrink-0 cursor-pointer items-center rounded-full outline-none focus-visible:ring-3"
      >
        <span className="group-aria-checked:bg-success flex h-8 w-14 items-center rounded-full bg-stone-400 p-1 transition-colors">
          <span className="size-6 rounded-full bg-white shadow transition-transform group-aria-checked:translate-x-6" />
        </span>
      </button>
    </div>
  );
}
