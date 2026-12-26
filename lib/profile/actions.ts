"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { NAME_MAX_LENGTH, usernameProblem } from "@/lib/auth-rules";
import { db } from "@/lib/db";
import { redrawImage } from "@/lib/images";
import {
  createUpload,
  deleteFile,
  saveImage,
  takeUpload,
  uploadsEnabled,
  type UploadPermission,
} from "@/lib/storage";
import { COVER_VALUES, FRIEND_VALUES } from "./options";

export type ProfileField = "name" | "username" | "bio";
export type ProfileResult =
  { ok: true } | { ok: false; error?: string; fields?: Partial<Record<ProfileField, string>> };

const SIGNED_OUT = { ok: false, error: "Sign in to change your profile" } as const;
const PICTURE_SIZE = { width: 384, height: 384 };

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter a name")
    .max(NAME_MAX_LENGTH, `Use at most ${NAME_MAX_LENGTH} characters`),
  username: z
    .string()
    .trim()
    .superRefine((value, context) => {
      const problem = value && usernameProblem(value);
      if (problem) context.addIssue({ code: "custom", message: problem });
    }),
  bio: z.string().trim().max(280, "Use at most 280 characters"),
  friend: z.enum(FRIEND_VALUES),
  cover: z.enum(COVER_VALUES),
});

const isUniqueViolation = (error: unknown) =>
  error instanceof Error && "code" in error && error.code === "P2002";

export async function updateProfile(form: FormData): Promise<ProfileResult> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const parsed = profileSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const { name, username, bio } = z.flattenError(parsed.error).fieldErrors;
    const fields = { name: name?.[0], username: username?.[0], bio: bio?.[0] };
    return Object.values(fields).some(Boolean)
      ? { ok: false, fields }
      : { ok: false, error: "Something in the form is not valid" };
  }

  const { name, username, bio, friend, cover } = parsed.data;
  const profile = { bio: bio || null, friend, cover };
  try {
    await db().user.update({
      where: { id: user.id },
      data: {
        name,
        username: username.toLowerCase() || null,
        displayUsername: username || null,
        profile: { upsert: { create: profile, update: profile } },
      },
    });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    return { ok: false, fields: { username: "That username is already taken" } };
  }
  refresh();
  return { ok: true };
}

export async function setWatchlistVisibility(isPublic: boolean): Promise<ProfileResult> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const watchlistVisibility = isPublic === true ? "PUBLIC" : "PRIVATE";
  await db().profile.upsert({
    where: { userId: user.id },
    create: { userId: user.id, watchlistVisibility },
    update: { watchlistVisibility },
  });
  refresh();
  return { ok: true };
}

/** Saves the new path first, so that a failure never leaves a profile pointing at a deleted file. */
async function replacePicture(userId: string, avatarPath: string | null) {
  const previous = await db().profile.findUnique({ where: { userId } });
  await db().profile.upsert({
    where: { userId },
    create: { userId, avatarPath },
    update: { avatarPath },
  });
  if (previous?.avatarPath) {
    await deleteFile(previous.avatarPath).catch((error: unknown) => {
      console.error("Could not delete a replaced picture:", error);
    });
  }
}

/** The browser then sends the file straight to the store, and calls finishPictureUpload. */
export async function startPictureUpload(): Promise<
  { ok: true; upload: UploadPermission } | { ok: false; error: string }
> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  if (!uploadsEnabled()) return { ok: false, error: "Uploading is not available right now" };
  return { ok: true, upload: await createUpload(user.id) };
}

export async function finishPictureUpload(path: string): Promise<ProfileResult> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const upload = await takeUpload(user.id, path);
  const image = upload && (await redrawImage(upload, PICTURE_SIZE));
  if (!image) return { ok: false, error: "Use a JPEG, PNG or WebP picture" };

  await replacePicture(user.id, await saveImage("avatars", image));
  refresh();
  return { ok: true };
}

/** Goes back to the chosen friend. This also drops the picture that came from Google. */
export async function removePicture(): Promise<ProfileResult> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  await replacePicture(user.id, null);
  await db().user.update({ where: { id: user.id }, data: { image: null } });
  refresh();
  return { ok: true };
}
