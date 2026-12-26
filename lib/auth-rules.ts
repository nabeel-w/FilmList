/** Shared by the server configuration and the forms. */
export const PASSWORD_MIN_LENGTH = 8;
export const NAME_MAX_LENGTH = 50;
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;

/** Names that could pass for FilmList itself, or clash with an address. */
const RESERVED_USERNAMES = new Set([
  "about",
  "account",
  "admin",
  "administrator",
  "anonymous",
  "api",
  "filmlist",
  "help",
  "me",
  "mod",
  "moderator",
  "null",
  "official",
  "owner",
  "privacy",
  "root",
  "security",
  "settings",
  "staff",
  "support",
  "system",
  "team",
  "terms",
  "undefined",
]);

/** Returns what is wrong with a username, or null. Dots and case do not get around the list. */
export function usernameProblem(value: string): string | null {
  if (value.length < USERNAME_MIN_LENGTH || value.length > USERNAME_MAX_LENGTH) {
    return `Use ${USERNAME_MIN_LENGTH} to ${USERNAME_MAX_LENGTH} characters`;
  }
  if (!/^[A-Za-z0-9_.]+$/.test(value)) return "Use only letters, numbers, dots and underscores";
  if (RESERVED_USERNAMES.has(value.toLowerCase().replace(/[._]/g, ""))) {
    return "That username is not available";
  }
  return null;
}
