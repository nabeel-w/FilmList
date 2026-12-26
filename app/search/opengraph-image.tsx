import { jpegResponse, renderShareCard, SHARE_SIZE } from "@/lib/share/render";

export const alt = "Search movies and TV shows on FilmList";
export const size = SHARE_SIZE;
export const contentType = "image/jpeg";

export default async function Image() {
  return jpegResponse(
    await renderShareCard({
      heading: "Search movies and TV shows",
      facts: "Ratings, cast and where to watch",
      line: "What are you in the mood for?",
      host: "remote",
    }),
  );
}
