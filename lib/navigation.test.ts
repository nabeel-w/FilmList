import { describe, expect, it } from "vitest";
import { safeReturnPath, signInHref } from "./navigation";

describe("safeReturnPath", () => {
  it.each(["/watchlist", "/search?q=dune&page=2", "/tv/1396#cast"])("keeps %s", (path) => {
    expect(safeReturnPath(path)).toBe(path);
  });

  it.each([
    undefined,
    "",
    ["/a", "/b"],
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "javascript:alert(1)",
    "/sign-in?next=/sign-in",
  ])("replaces %j with the home page", (path) => {
    expect(safeReturnPath(path)).toBe("/");
  });

  it("survives a round trip through the sign-in link", () => {
    const path = "/search?q=a&b=c";
    const next = new URL(signInHref(path), "http://localhost").searchParams.get("next")!;
    expect(safeReturnPath(next)).toBe(path);
  });
});
