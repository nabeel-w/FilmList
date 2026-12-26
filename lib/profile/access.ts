/** Who may see what. Kept free of database code so that every case can be tested. */

export function canSeeWatchlist(
  owner: { id: string; watchlistVisibility: "PRIVATE" | "PUBLIC" },
  viewerId: string | null,
): boolean {
  return owner.watchlistVisibility === "PUBLIC" || owner.id === viewerId;
}

/**
 * Only pictures from Google accounts. Any other address could be set through the sign-up endpoint, and
 * would let its owner see who opens the profile.
 */
export function trustedPicture(image: string | null): string | null {
  if (!image || !URL.canParse(image)) return null;
  const { protocol, hostname } = new URL(image);
  return protocol === "https:" && hostname.endsWith(".googleusercontent.com") ? image : null;
}

/**
 * A picture is as public as the profile it is on, and a profile needs a username to have a page.
 * Without one, only friends see it.
 */
export function canSeeAvatar(
  owner: { id: string; username: string | null },
  viewerId: string | null,
  areFriends: boolean,
): boolean {
  return owner.username !== null || owner.id === viewerId || areFriends;
}
