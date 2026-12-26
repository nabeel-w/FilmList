import { expect, it } from "vitest";
import { createCode, readCode } from "./code";

it("creates codes that can be read back", () => {
  const codes = Array.from({ length: 500 }, createCode);
  for (const code of codes) expect(readCode(code)).toBe(code);
  expect(new Set(codes).size).toBe(codes.length);
});

it("accepts capital letters and spaces around a code", () => {
  expect(readCode(" Cosy-Popcorn-K7M2QXW4 ")).toBe("cosy-popcorn-k7m2qxw4");
});

it.each([
  "",
  "cosy-popcorn",
  "cosy-popcorn-short",
  "cosy-popcorn-k7m2qxw4x",
  "../../admin",
  "a%00b",
])("rejects %j", (value) => expect(readCode(value)).toBeNull());
