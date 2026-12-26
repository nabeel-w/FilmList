import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/lib/auth";
import { GET, PATCH, POST } from "./route";

const watchlistItem = vi.hoisted(() => ({
  findMany: vi.fn(),
  createMany: vi.fn(),
  updateMany: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ getCurrentUser: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: () => ({ watchlistItem }) }));

const request = (body: unknown) =>
  new Request("http://localhost/api/watchlist", { method: "POST", body: JSON.stringify(body) });
const forged = { movieId: 42, userId: "victim" };

beforeEach(() => {
  for (const mock of Object.values(watchlistItem)) mock.mockReset();
  vi.mocked(getCurrentUser)
    .mockReset()
    .mockResolvedValue({ id: "session-user" } as never);
});

describe("watchlist API", () => {
  it("rejects every method without a session", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);
    const responses = await Promise.all([GET(), POST(request(forged)), PATCH(request(forged))]);
    expect(responses.map((response) => response.status)).toEqual([401, 401, 401]);
    for (const mock of Object.values(watchlistItem)) expect(mock).not.toHaveBeenCalled();
  });

  it("reads and writes only the session user's list", async () => {
    watchlistItem.findMany.mockResolvedValue([{ tmdbId: 42, status: "WATCHED" }]);
    watchlistItem.updateMany.mockResolvedValue({ count: 1 });
    expect(await (await GET()).json()).toEqual({ movies: [{ id: 42, watched: true }] });
    await POST(request(forged));
    await PATCH(request(forged));

    const mine = expect.objectContaining({ userId: "session-user" });
    expect(watchlistItem.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: mine }));
    expect(watchlistItem.createMany).toHaveBeenCalledWith(expect.objectContaining({ data: mine }));
    expect(watchlistItem.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: mine }));
  });

  it("returns 404 when marking a title that is not on the list", async () => {
    watchlistItem.updateMany.mockResolvedValue({ count: 0 });
    expect((await PATCH(request({ movieId: 42 }))).status).toBe(404);
  });

  it.each([{}, { movieId: { $ne: null } }, { movieId: "abc" }, { movieId: -1 }, null])(
    "rejects the invalid body %j",
    async (body) => {
      expect((await POST(request(body))).status).toBe(400);
      expect(watchlistItem.createMany).not.toHaveBeenCalled();
    },
  );
});
