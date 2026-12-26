import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { tmdbGet } from "./client";

vi.mock("@/lib/env", () => ({
  env: () => ({
    API_READ_ACCESS_TOKEN: "test-token",
    TMDB_API_URL: "https://api.themoviedb.org/3",
  }),
}));

const schema = z.object({ id: z.number() });
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

describe("tmdbGet", () => {
  it("sends the token in a header and encodes parameters", async () => {
    fetchMock.mockResolvedValue(Response.json({ id: 1, extra: true }));
    await expect(tmdbGet("/search/multi", schema, { query: "a&b=c", page: undefined }))
      .resolves //
      .toEqual({ id: 1 });

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe(
      "https://api.themoviedb.org/3/search/multi?language=en-US&query=a%26b%3Dc",
    );
    expect(init?.headers).toMatchObject({ authorization: "Bearer test-token" });
  });

  it.each([
    [404, "not-found"],
    [429, "rate-limited"],
    [401, "unavailable"],
    [503, "unavailable"],
  ])("turns status %s into %s", async (status, reason) => {
    fetchMock.mockResolvedValue(new Response("{}", { status }));
    await expect(tmdbGet("/movie/1", schema)).rejects.toMatchObject({ reason });
  });

  it("reports a network failure as unavailable", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    await expect(tmdbGet("/movie/1", schema)).rejects.toMatchObject({ reason: "unavailable" });
  });

  it.each([Response.json({ id: "1" }), new Response("<html>")])(
    "rejects a malformed body",
    async (response) => {
      fetchMock.mockResolvedValue(response);
      await expect(tmdbGet("/movie/1", schema)).rejects.toMatchObject({
        reason: "unexpected-response",
      });
    },
  );
});
