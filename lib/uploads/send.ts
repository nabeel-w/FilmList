import { put } from "@vercel/blob/client";
import { startUpload } from "./actions";

/** Sends a picture from the browser straight to the store. An action then has to check and use it. */
export async function sendImage(
  image: Blob,
): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  const start = await startUpload();
  if (!start.ok) return start;
  const { path, token } = start.upload;
  await put(path, image, { access: "private", token, contentType: image.type });
  return { ok: true, path };
}
