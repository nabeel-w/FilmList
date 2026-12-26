import { PASSWORD_MIN_LENGTH, USERNAME_MAX_LENGTH, USERNAME_MIN_LENGTH } from "@/lib/auth-rules";

export type AuthMode = "sign-in" | "sign-up";
export type AuthField = "username" | "email" | "password";

/** Quick feedback in the form. The server checks everything again. */
export function validateAuthForm(
  mode: AuthMode,
  values: Record<AuthField, string>,
): Partial<Record<AuthField, string>> {
  const errors: Partial<Record<AuthField, string>> = {};
  if (mode === "sign-up") {
    const { length } = values.username;
    if (length < USERNAME_MIN_LENGTH || length > USERNAME_MAX_LENGTH) {
      errors.username = `Use ${USERNAME_MIN_LENGTH} to ${USERNAME_MAX_LENGTH} characters`;
    } else if (!/^[A-Za-z0-9_.]+$/.test(values.username)) {
      errors.username = "Use only letters, numbers, dots and underscores";
    }
  }
  if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = "Enter a valid email address";
  if (!values.password) errors.password = "Enter your password";
  else if (mode === "sign-up" && values.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Use at least ${PASSWORD_MIN_LENGTH} characters`;
  }
  return errors;
}
