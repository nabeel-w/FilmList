import { describe, expect, it } from "vitest";
import { formatDate, formatRating, formatRuntime, yearOf } from "./format";

describe("formatRuntime", () => {
  it.each([
    [125, "2h 5m"],
    [120, "2h"],
    [45, "45m"],
    [0, null],
    [null, null],
  ])("formats %s minutes as %s", (minutes, expected) => {
    expect(formatRuntime(minutes)).toBe(expected);
  });
});

describe("yearOf", () => {
  it.each([
    ["2024-03-27", "2024"],
    ["", null],
    [null, null],
  ])("reads %s as %s", (date, expected) => {
    expect(yearOf(date)).toBe(expected);
  });
});

describe("formatRating", () => {
  it("keeps one decimal and leaves out missing ratings", () => {
    expect(formatRating(7.25)).toBe("7.3");
    expect(formatRating(8)).toBe("8.0");
    expect(formatRating(null)).toBeNull();
  });
});

describe("formatDate", () => {
  it("keeps the calendar day", () => {
    expect(formatDate("2026-01-01")).toBe("1 January 2026");
  });
});
