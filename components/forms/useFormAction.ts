"use client";

import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

type Errors<Field extends string> = Partial<Record<Field, string>>;
type Failure<Field extends string> = { ok: false; error?: string; fields?: Errors<Field> };

/** Submits a form to a server action, shows what is wrong and moves to the first wrong field. */
export function useFormAction<Field extends string, Success extends { ok: true }>(
  action: (form: FormData) => Promise<Success | Failure<Field>>,
  onSuccess: (result: Success) => void,
) {
  const [errors, setErrors] = useState<Errors<Field>>({});
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    startTransition(async () => {
      try {
        const result = await action(new FormData(form));
        if (result.ok) {
          setErrors({});
          onSuccess(result);
          return;
        }
        setErrors(result.fields ?? {});
        if (result.error) toast.error(result.error);
        const first = Object.entries(result.fields ?? {}).find(([, error]) => error)?.[0];
        if (first) form.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
      } catch {
        toast.error("Could not save this, please try again");
      }
    });
  }

  return { errors, pending, handleSubmit };
}
