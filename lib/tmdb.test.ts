import { describe, expect, it, vi } from "vitest";
import { TmdbError, tmdbFetch } from "./tmdb";

describe("tmdbFetch", () => {
  it("sends the token and returns the parsed body", async () => {
    vi.stubEnv("API_READ_ACCESS_TOKEN", "test-token");
    const fetchMock = vi.fn(async () => Response.json({ results: [] }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(tmdbFetch("/trending/movie/week")).resolves.toEqual({ results: [] });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.themoviedb.org/3/trending/movie/week",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer test-token" }),
      }),
    );
    vi.unstubAllEnvs();
  });

  it("throws the status when TMDB rejects the request", async () => {
    vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }));
    const error = await tmdbFetch("/movie/0").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(TmdbError);
    expect(error).toHaveProperty("status", 404);
  });
});
