"use client";

import { cn } from "cn";
import Image from "next/image";
import {
  useState,
  useTransition,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NAME_MAX_LENGTH, USERNAME_MAX_LENGTH } from "@/lib/auth-rules";
import { updateProfile, type ProfileField } from "@/lib/profile/actions";
import { COVERS, COVER_VALUES, FRIENDS, FRIEND_VALUES } from "@/lib/profile/options";
import type { Person } from "@/lib/profile/queries";

type Errors = Partial<Record<ProfileField, string>>;

function Field({
  name,
  label,
  hint,
  error,
  children,
}: {
  name: ProfileField;
  label: string;
  hint?: string;
  error?: string;
  children: (props: ComponentProps<"input"> & ComponentProps<"textarea">) => ReactNode;
}) {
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

const CHOICE =
  "has-checked:border-foreground has-focus-visible:ring-ring/60 cursor-pointer rounded-2xl border-2 border-transparent p-1.5 text-center text-xs font-medium has-focus-visible:ring-3";

export default function ProfileForm({ person }: { person: Person }) {
  const [errors, setErrors] = useState<Errors>({});
  const [pending, startTransition] = useTransition();
  const [cover, setCover] = useState(person.cover);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    startTransition(async () => {
      try {
        const result = await updateProfile(new FormData(form));
        if (result.ok) {
          setErrors({});
          toast.success("Your profile is saved");
          return;
        }
        setErrors(result.fields ?? {});
        if (result.error) toast.error(result.error);
        const first = Object.entries(result.fields ?? {}).find(([, error]) => error)?.[0];
        if (first) form.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
      } catch {
        toast.error("Could not save your profile, please try again");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Field name="name" label="Name" error={errors.name}>
        {(props) => (
          <Input
            {...props}
            defaultValue={person.name}
            autoComplete="nickname"
            maxLength={NAME_MAX_LENGTH}
            className="bg-background h-12 text-base md:text-base"
          />
        )}
      </Field>

      <Field
        name="username"
        label="Username"
        error={errors.username}
        hint="Gives you a public page with your name, picture and bio. Leave it empty to have none."
      >
        {(props) => (
          <Input
            {...props}
            defaultValue={person.username ?? ""}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={USERNAME_MAX_LENGTH}
            className="bg-background h-12 text-base md:text-base"
          />
        )}
      </Field>

      <Field
        name="bio"
        label="Bio"
        error={errors.bio}
        hint="Your comfort film, your popcorn order, anything."
      >
        {(props) => (
          <textarea
            {...props}
            defaultValue={person.bio ?? ""}
            rows={3}
            maxLength={280}
            className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive w-full rounded-md border px-3 py-2 text-base outline-none focus-visible:ring-3"
          />
        )}
      </Field>

      <fieldset>
        <legend className="text-sm font-medium">Your friend</legend>
        <p className="text-muted-foreground mt-1 mb-3 text-sm">
          They introduce you when you share your profile, and stand in when you have no picture.
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {FRIEND_VALUES.map((value) => (
            <label key={value} className={CHOICE}>
              <input
                type="radio"
                name="friend"
                value={value}
                defaultChecked={value === person.friend}
                className="sr-only"
              />
              <Image
                src={FRIENDS[value].face}
                alt=""
                className={cn("w-full rounded-xl bg-linear-to-br", COVERS[cover].className)}
              />
              <span className="mt-1.5 block">{FRIENDS[value].label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-sm font-medium">Cover colour</legend>
        <div className="flex flex-wrap gap-2">
          {COVER_VALUES.map((value) => (
            <label key={value} className={CHOICE}>
              <input
                type="radio"
                name="cover"
                value={value}
                checked={value === cover}
                onChange={() => setCover(value)}
                className="sr-only"
              />
              <span
                className={cn(
                  "block h-11 w-14 rounded-xl bg-linear-to-br",
                  COVERS[value].className,
                )}
              />
              <span className="mt-1.5 block">{COVERS[value].label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
