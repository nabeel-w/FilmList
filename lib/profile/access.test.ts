import { describe, expect, it } from "vitest";
import { canSeeAvatar, canSeeWatchlist, trustedPicture } from "./access";

describe("canSeeWatchlist", () => {
  const owner = (watchlistVisibility: "PRIVATE" | "PUBLIC") => ({ id: "a", watchlistVisibility });

  it("shows a private watchlist to its owner only", () => {
    expect(canSeeWatchlist(owner("PRIVATE"), "a")).toBe(true);
    expect(canSeeWatchlist(owner("PRIVATE"), "b")).toBe(false);
    expect(canSeeWatchlist(owner("PRIVATE"), null)).toBe(false);
  });

  it("shows a public watchlist to everyone", () => {
    expect(canSeeWatchlist(owner("PUBLIC"), "b")).toBe(true);
    expect(canSeeWatchlist(owner("PUBLIC"), null)).toBe(true);
  });
});

describe("canSeeAvatar", () => {
  it("keeps the picture private until there is a public page", () => {
    expect(canSeeAvatar({ id: "a", username: null }, null, false)).toBe(false);
    expect(canSeeAvatar({ id: "a", username: null }, "a", false)).toBe(true);
    expect(canSeeAvatar({ id: "a", username: null }, "b", false)).toBe(false);
    expect(canSeeAvatar({ id: "a", username: null }, "b", true)).toBe(true);
    expect(canSeeAvatar({ id: "a", username: "ana" }, null, false)).toBe(true);
  });
});

describe("trustedPicture", () => {
  it("accepts pictures from Google accounts", () => {
    const picture = "https://lh3.googleusercontent.com/a/abc=s96-c";
    expect(trustedPicture(picture)).toBe(picture);
  });

  it.each([
    null,
    "",
    "not an address",
    "https://tracker.example/pixel.gif",
    "https://googleusercontent.com.tracker.example/a",
    "https://evilgoogleusercontent.com/a",
    "http://lh3.googleusercontent.com/a",
    "javascript:alert(1)",
    "/media/avatars/someone.webp",
  ])("rejects %s", (image) => {
    expect(trustedPicture(image)).toBeNull();
  });
});
