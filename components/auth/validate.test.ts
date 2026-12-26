import { describe, expect, it } from "vitest";
import { validateAuthForm } from "./validate";

const valid = { username: "film.fan_1", email: "fan@example.test", password: "long enough" };

describe("validateAuthForm", () => {
  it("accepts valid details", () => {
    expect(validateAuthForm("sign-up", valid)).toEqual({});
    expect(validateAuthForm("sign-in", { ...valid, username: "" })).toEqual({});
  });

  it.each([
    ["username", "ab"],
    ["username", "a".repeat(21)],
    ["username", "film fan"],
    ["email", "fan@example"],
    ["password", "short"],
  ] as const)("rejects the %s %j at sign-up", (field, value) => {
    expect(Object.keys(validateAuthForm("sign-up", { ...valid, [field]: value }))).toEqual([field]);
  });

  it("does not reveal the password rules when signing in", () => {
    expect(validateAuthForm("sign-in", { ...valid, password: "short" })).toEqual({});
  });
});
