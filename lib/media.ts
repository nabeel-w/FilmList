import "server-only";
import { readFile } from "@/lib/storage";

export const notFound = () => new Response(null, { status: 404 });

/** Sends a stored picture. The caller has already checked that this visitor may see it. */
export async function imageResponse(path: string): Promise<Response> {
  const stream = await readFile(path);
  if (!stream) return notFound();
  return new Response(stream, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
