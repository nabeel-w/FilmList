import { jpegResponse, renderShareCard, SHARE_SIZE } from "@/lib/share/render";

export const alt = "Your FilmList watchlist";
export const size = SHARE_SIZE;
export const contentType = "image/jpeg";

export default async function Image() {
  return jpegResponse(
    await renderShareCard({
      heading: "Your watchlist",
      facts: "Everything you want to see next",
      line: "The popcorn is ready!",
      host: "popcorn",
    }),
  );
}
