"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

interface ConfirmButtonProps {
  label: string;
  /** For screen readers, when the label alone does not say what it is about. */
  description?: string;
  /** Names what happens, on the button that does it. */
  confirmLabel: string;
  /** Extra explanation, shown with the second step. */
  note?: string;
  disabled: boolean;
  onConfirm: () => void;
}

/** Asks once more before doing something that cannot be undone. */
export default function ConfirmButton(props: ConfirmButtonProps) {
  const { label, description, confirmLabel, note, disabled, onConfirm } = props;
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <Button
        type="button"
        variant="ghost"
        aria-label={description}
        disabled={disabled}
        onClick={() => setAsking(true)}
      >
        {label}
      </Button>
    );
  }
  return (
    <div>
      {note && <p className="mb-3">{note}</p>}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          autoFocus
          className="bg-destructive hover:bg-destructive/85"
          disabled={disabled}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setAsking(false)}>
          Keep
        </Button>
      </div>
    </div>
  );
}
