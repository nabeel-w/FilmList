"use client";

import { toast } from "sonner";
import Field, { INPUT, TEXTAREA } from "@/components/forms/Field";
import LookFields from "@/components/forms/LookFields";
import { useFormAction } from "@/components/forms/useFormAction";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NAME_MAX_LENGTH, USERNAME_MAX_LENGTH } from "@/lib/auth-rules";
import { updateProfile } from "@/lib/profile/actions";
import type { Person } from "@/lib/profile/queries";

export default function ProfileForm({ person }: { person: Person }) {
  const { errors, pending, handleSubmit } = useFormAction(updateProfile, () =>
    toast.success("Your profile is saved"),
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Field name="name" label="Name" error={errors.name}>
        {(props) => (
          <Input
            {...props}
            defaultValue={person.name}
            autoComplete="nickname"
            maxLength={NAME_MAX_LENGTH}
            className={INPUT}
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
            className={INPUT}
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
            className={TEXTAREA}
          />
        )}
      </Field>
      <LookFields
        friend={person.friend}
        cover={person.cover}
        friendLegend="Your friend"
        friendHint="They introduce you when you share your profile, and stand in when you have no picture."
      />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
