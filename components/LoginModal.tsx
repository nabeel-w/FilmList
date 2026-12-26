"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn, signUp } from "@/lib/auth-client";
import { PASSWORD_MIN_LENGTH, USERNAME_MAX_LENGTH, USERNAME_MIN_LENGTH } from "@/lib/auth-rules";
import ErrorAlert from "./ErrorAlert";
import GoogleIcon from "./GoogleIcon";

interface LoginModalProps {
  googleEnabled: boolean;
  onClose: () => void;
}

export default function LoginModal({ googleEnabled, onClose }: LoginModalProps) {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const field = (name: string) => String(form.get(name) ?? "");
    const [email, password, username] = [field("email"), field("password"), field("username")];
    if (isSignUp && password !== field("confirmation")) {
      setError("Passwords didn't match");
      return;
    }

    setPending(true);
    setError(null);
    const result = isSignUp
      ? await signUp.email({ name: username, username, email, password })
      : await signIn.email({ email, password });
    setPending(false);
    if (result.error) {
      setError(result.error.message ?? "Something went wrong, please try again");
      return;
    }
    router.refresh(); // the page was rendered for a signed-out visitor
    onClose();
  }

  const title = isSignUp ? "Sign Up" : "Login";

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black bg-opacity-25 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
        className="flex w-[90%] flex-col rounded bg-white p-5 md:w-[350px]"
      >
        <button
          type="button"
          aria-label="Close"
          className="place-self-end text-xl text-black"
          onClick={onClose}
        >
          X
        </button>
        {error && <ErrorAlert message={error} onClose={() => setError(null)} />}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <h2 id="login-title" className="orange_gradient my-3 text-center text-3xl font-semibold">
            {title}
          </h2>
          {isSignUp && (
            <Field
              label="Username"
              name="username"
              autoComplete="username"
              minLength={USERNAME_MIN_LENGTH}
              maxLength={USERNAME_MAX_LENGTH}
              pattern="[A-Za-z0-9_.]+"
              title="Letters, numbers, dots and underscores"
            />
          )}
          <Field label="Email" name="email" type="email" autoComplete="email" />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            minLength={isSignUp ? PASSWORD_MIN_LENGTH : undefined}
          />
          {isSignUp && (
            <Field
              label="Confirm Password"
              name="confirmation"
              type="password"
              autoComplete="new-password"
            />
          )}
          <button type="submit" className="black_btn mt-3" disabled={pending}>
            {pending ? "Please wait…" : title}
          </button>
        </form>
        <p className="my-3 text-center">
          {isSignUp ? "Already registered?" : "Haven't registered yet?"}{" "}
          <button
            type="button"
            className="text-blue-700"
            onClick={() => {
              setIsSignUp((previous) => !previous);
              setError(null);
            }}
          >
            {isSignUp ? "Login" : "Sign Up"}
          </button>
        </p>
        {googleEnabled && (
          <button
            type="button"
            className="outline_btn"
            onClick={() => signIn.social({ provider: "google", callbackURL: "/" })}
          >
            <GoogleIcon className="size-4 me-2" />
            Continue with Google
          </button>
        )}
      </div>
    </div>
  );
}

type FieldProps = { label: string; name: string } & React.ComponentProps<"input">;

function Field({ label, name, ...input }: FieldProps) {
  return (
    <div>
      <label htmlFor={name} className="orange_gradient">
        {label}
      </label>
      <input
        id={name}
        name={name}
        required
        className="h-9 w-full rounded-md border border-slate-300 bg-transparent px-2 text-sm"
        {...input}
      />
    </div>
  );
}
