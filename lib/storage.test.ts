import { describe, expect, it, vi } from "vitest";
import { isUploadBy } from "./storage";

vi.mock("server-only", () => ({}));

const id = "3f2b8c1e-0000-4000-8000-123456789abc";

describe("isUploadBy", () => {
  it("accepts a path the server chose for this person", () => {
    expect(isUploadBy("ana", `incoming/ana/${id}`)).toBe(true);
  });

  it.each([
    ["another person's upload", `incoming/bo/${id}`],
    ["a stored picture", `avatars/${id}.webp`],
    ["a path that climbs out", `incoming/ana/../bo/${id}`],
    ["a longer path", `incoming/ana/${id}/x`],
    ["a full address", `https://example.com/incoming/ana/${id}`],
    ["something else", { path: id }],
  ])("rejects %s", (_, path) => {
    expect(isUploadBy("ana", path)).toBe(false);
  });
});
