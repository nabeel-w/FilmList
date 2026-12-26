import { describe, expect, it } from "vitest";
import { hostFor } from "./host";

describe("hostFor", () => {
  it("chooses a friend by genre", () => {
    expect(hostFor(["Comedy", "Drama"]).name).toBe("pointing");
  });

  it("never jokes about war, history or documentaries", () => {
    const serious = "Phones away for this one.";
    expect(hostFor(["Comedy", "War"]).line).toBe(serious);
    expect(hostFor(["Horror", "Documentary"]).line).toBe(serious);
  });

  it("has a friend for a title with no known genre", () => {
    expect(hostFor([]).line).toBe("Movie night, anyone?");
  });
});
