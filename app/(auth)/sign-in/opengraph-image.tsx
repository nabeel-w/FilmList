import { jpegResponse, renderShareCard, SHARE_SIZE } from "@/lib/share/render";

export const alt = "Sign in to FilmList";
export const size = SHARE_SIZE;
export const contentType = "image/jpeg";

export default async function Image() {
  return jpegResponse(
    await renderShareCard({
      heading: "Welcome back",
      facts: "Sign in to see your watchlist",
      line: "Saved you a seat!",
      host: "waving",
    }),
  );
}
