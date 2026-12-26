import { cn } from "cn";
import type { ComponentProps, ReactNode } from "react";
import { Label } from "@/components/ui/label";

export const INPUT = "bg-background h-12 text-base md:text-base";
export const TEXTAREA =
  "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive w-full rounded-md border px-3 py-2 text-base outline-none focus-visible:ring-3";

interface FieldProps {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  /** Draws the input with the props that connect it to its label and note. */
  children: (props: ComponentProps<"input"> & ComponentProps<"textarea">) => ReactNode;
}

export default function Field({ name, label, hint, error, children }: FieldProps) {
  const note = error ?? hint;
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      {children({
        id: name,
        name,
        "aria-invalid": Boolean(error),
        "aria-describedby": note ? `${name}-note` : undefined,
      })}
      {note && (
        <p
          id={`${name}-note`}
          role={error ? "alert" : undefined}
          className={cn("text-sm", error ? "text-destructive" : "text-muted-foreground")}
        >
          {note}
        </p>
      )}
    </div>
  );
}
