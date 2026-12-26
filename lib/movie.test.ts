import { describe, expect, it } from "vitest";
import { formatRuntime, genreNames, releaseYear, starRating } from "./movie";

describe("starRating", () => {
  it.each([
    [10, "5.0"],
    [7.3, "3.6"],
    [0, "0.0"],
  ])("converts %s out of 10 to %s", (average, expected) => {
    expect(starRating(average)).toBe(expected);
  });
});

describe("formatRuntime", () => {
  it.each([
    [125, "2h 5m"],
    [120, "2h"],
    [45, "45m"],
    [0, null],
    [null, null],
    [undefined, null],
  ])("formats %s minutes as %s", (minutes, expected) => {
    expect(formatRuntime(minutes)).toBe(expected);
  });
});

describe("genreNames", () => {
  it("keeps the order and skips unknown ids", () => {
    expect(genreNames([18, 999999, 28])).toEqual(["Drama", "Action"]);
  });
});

describe("releaseYear", () => {
  it.each([
    ["2024-03-27", "2024"],
    ["", null],
    [undefined, null],
  ])("reads %s as %s", (date, expected) => {
    expect(releaseYear(date)).toBe(expected);
  });
});
