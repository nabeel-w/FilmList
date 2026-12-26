import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { formatRating, formatRuntime, tmdbImage, yearOf } from "@/lib/format";
import { DEFAULT_REGION } from "@/lib/region";
import { hostFor } from "@/lib/share/host";
import { jpegResponse, renderShareCard } from "@/lib/share/render";
import { getTitle } from "@/lib/tmdb";
import type { TitleDetails } from "@/lib/tmdb/types";

const FALLBACK_CACHE = "public, max-age=300, s-maxage=300";

/** The card is still worth sending without a poster, so a slow image is skipped. */
async function loadPoster(path: string | null): Promise<string | null> {
  if (!path) return null;
  try {
    const response = await fetch(tmdbImage(path, "w500"), { signal: AbortSignal.timeout(4000) });
    if (!response.ok) return null;
    const type = response.headers.get("content-type") ?? "image/jpeg";
    return `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

async function titleCard(title: TitleDetails): Promise<Response> {
  const { show } = title;
  const host = hostFor(title.genres);
  const facts = [
    show ? "TV show" : "Movie",
    yearOf(title.date),
    show
      ? show.seasonCount > 0 && `${show.seasonCount} season${show.seasonCount === 1 ? "" : "s"}`
      : formatRuntime(title.runtimeMinutes),
  ];
  const image = await renderShareCard({
    heading: title.name,
    facts: facts.filter(Boolean).join(" · "),
    line: host.line,
    host: host.name,
    rating: formatRating(title.rating),
    poster: await loadPoster(title.posterPath),
  });
  return jpegResponse(image);
}

export async function GET(_request: Request, { params }: RouteContext<"/og/[mediaType]/[id]">) {
  const { mediaType, id } = await params;
  if ((mediaType !== "movie" && mediaType !== "tv") || !/^[1-9]\d{0,9}$/.test(id)) {
    return new Response(null, { status: 404 });
  }
  try {
    const title = await getTitle(mediaType, Number(id), DEFAULT_REGION);
    if (!title) return new Response(null, { status: 404 });
    return await titleCard(title);
  } catch (error) {
    console.error("Could not draw a share image:", error);
    const image = await readFile(join(process.cwd(), "app/opengraph-image.png"));
    return new Response(new Uint8Array(image), {
      headers: { "Content-Type": "image/png", "Cache-Control": FALLBACK_CACHE },
    });
  }
}
