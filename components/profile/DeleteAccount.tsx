"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteUser } from "@/lib/auth-client";

const MESSAGES: Record<string, string> = {
  INVALID_PASSWORD: "That password is not right",
  SESSION_EXPIRED: "For your safety, sign out, sign in again and then delete your account",
  SESSION_NOT_FRESH: "For your safety, sign out, sign in again and then delete your account",
};

export default function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    if (hasPassword && !password) {
      setError("Enter your password");
      return;
    }
    setPending(true);
    const result = await deleteUser(hasPassword ? { password } : {});
    if (result.error) {
      setError(
        MESSAGES[result.error.code ?? ""] ?? "Could not delete your account, please try again",
      );
      setPending(false);
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <details>
      <summary className="text-destructive focus-visible:ring-ring/60 inline-flex min-h-11 cursor-pointer items-center rounded-md font-semibold outline-none focus-visible:ring-3">
        Delete my account
      </summary>
      <form onSubmit={handleSubmit} noValidate className="mt-3 max-w-md space-y-4">
        <p className="text-muted-foreground">
          This permanently deletes your profile, picture and watchlist. It cannot be undone.
        </p>
        {hasPassword && (
          <div className="space-y-2">
            <Label htmlFor="delete-password">Your password</Label>
            <Input
              id="delete-password"
              name="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "delete-error" : undefined}
              className="bg-background h-12 text-base md:text-base"
            />
          </div>
        )}
        {error && (
          <p id="delete-error" role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        <Button type="submit" className="bg-destructive hover:bg-destructive/85" disabled={pending}>
          {pending ? "Deleting…" : "Delete account for good"}
        </Button>
      </form>
    </details>
  );
}
