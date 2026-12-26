import { describe, expect, it } from "vitest";
import { usernameProblem } from "./auth-rules";

describe("usernameProblem", () => {
  it.each(["ana", "Ana_One", "movie.fan.99"])("accepts %s", (name) => {
    expect(usernameProblem(name)).toBeNull();
  });

  it.each(["ab", "a".repeat(21), "ana one", "ana/one", "ána"])("rejects %s", (name) => {
    expect(usernameProblem(name)).not.toBeNull();
  });

  it.each(["admin", "FilmList", "s.u.p.p.o.r.t", "_admin_"])("keeps %s reserved", (name) => {
    expect(usernameProblem(name)).toBe("That username is not available");
  });
});
