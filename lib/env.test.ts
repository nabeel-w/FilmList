import { describe, expect, it } from "vitest";
import { parseEnv } from "./env";

const valid = {
  DATABASE_URL: "postgresql://user:hunter2@db.example.com/app",
  API_READ_ACCESS_TOKEN: "token",
  BETTER_AUTH_SECRET: "x".repeat(32),
  BETTER_AUTH_URL: "http://localhost:3000",
};

describe("parseEnv", () => {
  it("accepts a complete environment", () => {
    expect(parseEnv(valid)).toEqual({
      ...valid,
      TMDB_API_URL: "https://api.themoviedb.org/3",
      CHATGPT_MODEL: "gpt-6-luna",
    });
  });

  it("names every missing variable", () => {
    expect(() => parseEnv({})).toThrow(
      /DATABASE_URL, API_READ_ACCESS_TOKEN, BETTER_AUTH_SECRET, BETTER_AUTH_URL/,
    );
  });

  it("does not reveal the value of an invalid variable", () => {
    const parse = () => parseEnv({ ...valid, DATABASE_URL: "mysql://user:hunter2@host/app" });
    expect(parse).toThrow(/DATABASE_URL/);
    expect(parse).not.toThrow(/hunter2/);
  });
});
