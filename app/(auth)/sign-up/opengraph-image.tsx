import { jpegResponse, renderShareCard, SHARE_SIZE } from "@/lib/share/render";

export const alt = "Create a FilmList account";
export const size = SHARE_SIZE;
export const contentType = "image/jpeg";

export default async function Image() {
  return jpegResponse(
    await renderShareCard({
      heading: "Join movie night",
      facts: "Keep a watchlist of movies and TV shows",
      line: "Snacks are on me.",
      host: "soda",
    }),
  );
}
