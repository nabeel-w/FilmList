import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import ShareCard, { type ShareCardProps } from "@/components/share/ShareCard";
import type { HostName } from "./host";

export const SHARE_SIZE = { width: 1200, height: 630 };

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));
const art = async (file: HostName | "reel") => {
  const data = await readFile(join(process.cwd(), "assets/share", `${file}.png`));
  return `data:image/png;base64,${data.toString("base64")}`;
};

async function loadFonts() {
  const [medium, bold, mediumExtended, boldExtended] = await Promise.all([
    font("bricolage-grotesque-latin-500-normal.woff"),
    font("bricolage-grotesque-latin-800-normal.woff"),
    font("bricolage-grotesque-latin-ext-500-normal.woff"),
    font("bricolage-grotesque-latin-ext-800-normal.woff"),
  ]);
  return [
    { name: "Bricolage", data: medium, weight: 500 as const },
    { name: "Bricolage", data: bold, weight: 800 as const },
    // Letters such as "ş" and "ő" are in a separate file.
    { name: "Bricolage Extended", data: mediumExtended, weight: 500 as const },
    { name: "Bricolage Extended", data: boldExtended, weight: 800 as const },
  ];
}

type CardOptions = Omit<ShareCardProps, "hostArt" | "reelArt"> & { host: HostName };

/** A JPEG, because some chat apps ignore preview images as large as the PNG would be. */
export async function renderShareCard({ host, ...card }: CardOptions): Promise<Buffer> {
  const [fonts, hostArt, reelArt] = await Promise.all([loadFonts(), art(host), art("reel")]);
  const image = new ImageResponse(<ShareCard {...card} hostArt={hostArt} reelArt={reelArt} />, {
    ...SHARE_SIZE,
    fonts,
  });
  return sharp(Buffer.from(await image.arrayBuffer()))
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
}

/** Browsers keep a card for a day. The CDN refreshes it in the background after that. */
const CACHE = "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800";
/** Cards with a name go away soon after the person changes or deletes it. */
const PERSONAL_CACHE = "public, max-age=300, s-maxage=300";

export function jpegResponse(image: Buffer, { personal = false } = {}): Response {
  return new Response(new Uint8Array(image), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": personal ? PERSONAL_CACHE : CACHE },
  });
}
