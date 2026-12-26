import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/*
 * AES-256-GCM, which also notices when the stored text was changed. The key is only in the
 * environment, so a copy of the database is not enough to read a session.
 */

const VERSION = "v1";
/** Ties the text to its purpose, so that it cannot be swapped with other encrypted data. */
const PURPOSE = Buffer.from("filmlist:chatgpt-session:v1");

function readKey(key: string): Buffer {
  const bytes = Buffer.from(key, "base64");
  if (bytes.length !== 32) throw new Error("CHATGPT_SESSION_KEY must be 32 bytes in base64");
  return bytes;
}

export function encrypt(text: string, key: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", readKey(key), iv).setAAD(PURPOSE);
  const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const parts = [iv, cipher.getAuthTag(), data].map((part) => part.toString("base64url"));
  return [VERSION, ...parts].join(".");
}

/** Throws when the key is wrong or the text was changed. */
export function decrypt(sealed: string, key: string): string {
  const [version, iv, tag, data] = sealed.split(".");
  if (version !== VERSION || !iv || !tag || data === undefined) {
    throw new Error("Unknown format of an encrypted session");
  }
  const decipher = createDecipheriv("aes-256-gcm", readKey(key), Buffer.from(iv, "base64url"), {
    authTagLength: 16,
  })
    .setAAD(PURPOSE)
    .setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(data, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}
