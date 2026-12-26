"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Field, { INPUT, TEXTAREA } from "@/components/forms/Field";
import LookFields from "@/components/forms/LookFields";
import { useFormAction } from "@/components/forms/useFormAction";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveList } from "@/lib/lists/actions";
import { LIST_DESCRIPTION_MAX_LENGTH, LIST_NAME_MAX_LENGTH } from "@/lib/lists/rules";
import type { ListDetails } from "@/lib/lists/store";

/** Creates a list, or changes the given one. */
export default function ListForm({ list }: { list?: ListDetails & { id: string } }) {
  const router = useRouter();
  const { errors, pending, handleSubmit } = useFormAction(
    (form) => saveList(list?.id ?? null, form),
    ({ id }) => {
      if (list) toast.success("Your list is saved");
      else router.push(`/lists/${id}`);
    },
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Field name="name" label="Name" error={errors.name}>
        {(props) => (
          <Input
            {...props}
            defaultValue={list?.name}
            placeholder="Friday movie night"
            autoComplete="off"
            maxLength={LIST_NAME_MAX_LENGTH}
            className={INPUT}
          />
        )}
      </Field>
      <Field
        name="description"
        label="Description"
        error={errors.description}
        hint="Optional. House rules, a theme, who brings the snacks."
      >
        {(props) => (
          <textarea
            {...props}
            defaultValue={list?.description ?? ""}
            rows={3}
            maxLength={LIST_DESCRIPTION_MAX_LENGTH}
            className={TEXTAREA}
          />
        )}
      </Field>
      <LookFields
        friend={list?.friend ?? "POPCORN"}
        cover={list?.cover ?? "MINT"}
        friendLegend="Host"
        friendHint="They welcome people to the list, and are on its cover when there is no picture."
      />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving…" : list ? "Save list" : "Create list"}
      </Button>
    </form>
  );
}
