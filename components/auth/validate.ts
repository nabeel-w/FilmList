import { PASSWORD_MIN_LENGTH, usernameProblem } from "@/lib/auth-rules";

export type AuthMode = "sign-in" | "sign-up";
export type AuthField = "username" | "email" | "password";

/** Quick feedback in the form. The server checks everything again. */
export function validateAuthForm(
  mode: AuthMode,
  values: Record<AuthField, string>,
): Partial<Record<AuthField, string>> {
  const errors: Partial<Record<AuthField, string>> = {};
  if (mode === "sign-up") {
    const problem = usernameProblem(values.username);
    if (problem) errors.username = problem;
  }
  if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = "Enter a valid email address";
  if (!values.password) errors.password = "Enter your password";
  else if (mode === "sign-up" && values.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Use at least ${PASSWORD_MIN_LENGTH} characters`;
  }
  return errors;
}
