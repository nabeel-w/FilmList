"use server";

import { getCurrentUser } from "@/lib/auth";
import { countAttempt } from "@/lib/rate-limit";
import { createUpload, uploadsEnabled, type UploadPermission } from "@/lib/storage";

const UPLOADS = { action: "upload", max: 30, minutes: 60 };

/** Lets the browser send one file to the store. Another action then checks and uses that file. */
export async function startUpload(): Promise<
  { ok: true; upload: UploadPermission } | { ok: false; error: string }
> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Sign in to upload a picture" };
  if (!uploadsEnabled()) return { ok: false, error: "Uploading is not available right now" };
  if (!(await countAttempt(UPLOADS, user.id))) {
    return { ok: false, error: "That is a lot of pictures. Try again in an hour." };
  }
  return { ok: true, upload: await createUpload(user.id) };
}
