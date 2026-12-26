"use client";

import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ComponentProps, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, signUp } from "@/lib/auth-client";
import { PASSWORD_MIN_LENGTH, USERNAME_MAX_LENGTH, USERNAME_MIN_LENGTH } from "@/lib/auth-rules";
import GoogleIcon from "./GoogleIcon";
import { validateAuthForm, type AuthField, type AuthMode } from "./validate";

interface AuthFormProps {
  mode: AuthMode;
  returnTo: string;
  googleEnabled: boolean;
}

export default function AuthForm({ mode, returnTo, googleEnabled }: AuthFormProps) {
  const router = useRouter();
  const [errors, setErrors] = useState<Partial<Record<AuthField, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const signingUp = mode === "sign-up";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (name: AuthField) => String(data.get(name) ?? "");
    const values = {
      username: read("username").trim(),
      email: read("email").trim(),
      password: read("password"),
    };

    const found = validateAuthForm(mode, values);
    setErrors(found);
    setFormError(null);
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      form.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setPending(true);
    const { username, email, password } = values;
    const { error } = signingUp
      ? await signUp.email({ name: username, username, email, password })
      : await signIn.email({ email, password });
    if (error) {
      setPending(false);
      setFormError(
        error.status === 429
          ? "Too many attempts. Please wait a moment and try again."
          : (error.message ?? "Something went wrong, please try again."),
      );
      return;
    }
    router.replace(returnTo);
    router.refresh();
  }

  const otherHref = `${signingUp ? "/sign-in" : "/sign-up"}?${new URLSearchParams({ next: returnTo })}`;

  return (
    <div className="bg-card mx-auto w-full max-w-md rounded-xl border p-6 shadow-sm sm:p-8">
      <h1 className="text-3xl font-bold tracking-tight">
        {signingUp ? "Create your account" : "Welcome back"}
      </h1>
      <p className="text-muted-foreground mt-2">
        {signingUp
          ? "Keep a watchlist of everything you want to see."
          : "Sign in to get to your watchlist."}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        {signingUp && (
          <Field
            name="username"
            label="Username"
            hint={`${USERNAME_MIN_LENGTH} to ${USERNAME_MAX_LENGTH} letters, numbers, dots or underscores`}
            error={errors.username}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
          />
        )}
        <Field
          name="email"
          label="Email"
          type="email"
          inputMode="email"
          error={errors.email}
          autoComplete="email"
        />
        <Field
          name="password"
          label="Password"
          type="password"
          hint={signingUp ? `At least ${PASSWORD_MIN_LENGTH} characters` : undefined}
          error={errors.password}
          autoComplete={signingUp ? "new-password" : "current-password"}
        />
        {formError && (
          <p role="alert" className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
            {formError}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" aria-hidden="true" />}
          {signingUp ? "Create account" : "Sign in"}
        </Button>
      </form>

      {googleEnabled && (
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="mt-3 w-full"
          onClick={() => signIn.social({ provider: "google", callbackURL: returnTo })}
        >
          <GoogleIcon />
          Continue with Google
        </Button>
      )}

      <p className="text-muted-foreground mt-6 text-center text-sm">
        {signingUp ? "Already have an account?" : "New to FilmList?"}{" "}
        <Link
          href={otherHref}
          replace
          className="text-brand-strong inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
        >
          {signingUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}

interface FieldProps extends ComponentProps<"input"> {
  name: AuthField;
  label: string;
  hint?: string;
  error?: string;
}

function Field({ name, label, hint, error, ...input }: FieldProps) {
  const message = error ?? hint;
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? `${name}-message` : undefined}
        // 16px text stops iOS from zooming in on focus.
        className="bg-background h-12 text-base md:text-base"
        {...input}
      />
      {message && (
        <p
          id={`${name}-message`}
          className={error ? "text-destructive text-sm" : "text-muted-foreground text-sm"}
        >
          {message}
        </p>
      )}
    </div>
  );
}
