import { expect, it } from "vitest";
import { redactUrl } from "./analytics";

const SITE = "https://filmlist.example";

it.each([
  ["/join/cosy-popcorn-k7m2qxw4", "/join/[hidden]"],
  ["/u/ana", "/u/[hidden]"],
  ["/lists/abc123", "/lists/[hidden]"],
  ["/lists/abc123/edit", "/lists/[hidden]/edit"],
  ["/search?q=dune", "/search"],
  ["/sign-in?next=%2Fjoin%2Fcosy-popcorn-k7m2qxw4", "/sign-in"],
])("hides what is private in %s", (path, expected) => {
  expect(redactUrl(SITE + path)).toBe(SITE + expected);
});

it.each(["/", "/movie/1", "/tv/1396", "/lists", "/lists/new", "/watchlist"])("keeps %s", (path) => {
  expect(redactUrl(SITE + path)).toBe(SITE + path);
});
