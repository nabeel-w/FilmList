import "server-only";
import { randomUUID } from "node:crypto";
import { del, get, put } from "@vercel/blob";
import { generateClientTokenFromReadWriteToken } from "@vercel/blob/client";

/*
 * Files people upload, in a private Vercel Blob store. A file has no public address: it is only sent
 * by a route that first checks who may see it.
 *
 * An upload has three steps:
 *   1. createUpload gives the browser permission to write one file, at a path the server chose.
 *   2. The browser sends the file straight to the store, into "incoming/".
 *   3. takeUpload reads it back for checking and deletes it. Only a redrawn copy is ever shown.
 */

type Folder = "avatars" | "lists";

const UPLOAD_MAX_BYTES = 5_000_000;
const UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp"];
const UPLOAD_MINUTES = 5;
const UUID = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";

/** Local setups can leave the store out. Uploading is then not offered. */
export function uploadsEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export interface UploadPermission {
  path: string;
  token: string;
}

export async function createUpload(userId: string): Promise<UploadPermission> {
  const path = `incoming/${userId}/${randomUUID()}`;
  const token = await generateClientTokenFromReadWriteToken({
    pathname: path,
    allowedContentTypes: UPLOAD_TYPES,
    maximumSizeInBytes: UPLOAD_MAX_BYTES,
    validUntil: Date.now() + UPLOAD_MINUTES * 60_000,
    addRandomSuffix: false,
    allowOverwrite: false,
    ttlDays: 1, // removes uploads that were never finished
  });
  return { path, token };
}

export function isUploadBy(userId: string, path: unknown): path is string {
  const prefix = `incoming/${userId}/`;
  return (
    typeof path === "string" &&
    path.startsWith(prefix) &&
    new RegExp(`^${UUID}$`).test(path.slice(prefix.length))
  );
}

/** The bytes of a finished upload, which is deleted. Null if there is none. */
export async function takeUpload(userId: string, path: unknown): Promise<Buffer | null> {
  if (!isUploadBy(userId, path)) return null;
  const file = await get(path, { access: "private", useCache: false });
  if (file?.statusCode !== 200) return null;
  try {
    if (file.blob.size > UPLOAD_MAX_BYTES) {
      await file.stream.cancel();
      return null;
    }
    return Buffer.from(await new Response(file.stream).arrayBuffer());
  } finally {
    await deleteFile(path);
  }
}

/** Returns the path to keep in the database. */
export async function saveImage(folder: Folder, image: Buffer): Promise<string> {
  const path = `${folder}/${randomUUID()}.webp`;
  await put(path, image, { access: "private", contentType: "image/webp" });
  return path;
}

export async function readFile(path: string): Promise<ReadableStream | null> {
  const file = await get(path, { access: "private" });
  return file?.statusCode === 200 ? file.stream : null;
}

export async function deleteFile(path: string): Promise<void> {
  await del(path);
}

/** For a file that nothing points at any more: a failure must not undo what the person just did. */
export async function discardFile(path: string | null | undefined): Promise<void> {
  if (!path) return;
  await deleteFile(path).catch((error: unknown) => {
    console.error("Could not delete an unused file:", error);
  });
}
