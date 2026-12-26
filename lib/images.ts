import "server-only";
import sharp from "sharp";

const MAX_PIXELS = 4096 * 4096;

/** By content, because a file's name and declared type can say anything. */
function isPhoto(bytes: Buffer): boolean {
  return (
    bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ||
    bytes.subarray(0, 8).equals(Buffer.from("\x89PNG\r\n\x1a\n", "latin1")) ||
    (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP")
  );
}

/**
 * Draws an uploaded image again as WebP at a fixed size, or returns null if it is not a JPEG, PNG or
 * WebP. Only the pixels survive, so location data and anything hidden in the file are dropped.
 */
export async function redrawImage(
  bytes: Buffer,
  size: { width: number; height: number },
): Promise<Buffer | null> {
  if (!isPhoto(bytes)) return null;
  try {
    return await sharp(bytes, { limitInputPixels: MAX_PIXELS })
      .autoOrient()
      .resize({ ...size, fit: "cover" })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return null;
  }
}
