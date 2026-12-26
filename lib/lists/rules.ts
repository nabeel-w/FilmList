import type { ListRole } from "@/lib/generated/prisma/enums";

export type GuestRole = Exclude<ListRole, "OWNER">;

export const ROLE_LABELS: Record<ListRole, string> = {
  OWNER: "Owner",
  EDITOR: "Can add titles",
  VIEWER: "Can look",
};

export const LIST_NAME_MAX_LENGTH = 80;
export const LIST_DESCRIPTION_MAX_LENGTH = 500;

/** Keeps a list quick to open, because every title is looked up. */
export const MAX_TITLES = 200;
export const MAX_MEMBERS = 50;
export const MAX_LISTS = 50;

/** Who may add and remove titles. Everything else about a list is up to its owner. */
export const EDIT_ROLES: ListRole[] = ["OWNER", "EDITOR"];

export const canEdit = (role: ListRole) => EDIT_ROLES.includes(role);
