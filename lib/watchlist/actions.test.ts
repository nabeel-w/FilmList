import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/lib/auth";
import { addToWatchlist, removeFromWatchlist, setWatchStatus, type TitleRef } from "./actions";

const watchlistItem = vi.hoisted(() => ({
  createMany: vi.fn(),
  deleteMany: vi.fn(),
  updateMany: vi.fn(),
}));
vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("@/lib/auth", () => ({ getCurrentUser: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: () => ({ watchlistItem }) }));

const title: TitleRef = { mediaType: "tv", id: 1396 };
const mine = { userId: "session-user", mediaType: "TV", tmdbId: 1396 };

beforeEach(() => {
  for (const mock of Object.values(watchlistItem)) mock.mockReset().mockResolvedValue({ count: 1 });
  vi.mocked(getCurrentUser)
    .mockReset()
    .mockResolvedValue({ id: "session-user" } as never);
});

describe("watchlist actions", () => {
  it("do nothing without a session", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);
    const results = await Promise.all([
      addToWatchlist(title),
      removeFromWatchlist(title),
      setWatchStatus(title, "WATCHED"),
    ]);
    expect(results.every((result) => !result.ok)).toBe(true);
    for (const mock of Object.values(watchlistItem)) expect(mock).not.toHaveBeenCalled();
  });

  it("only touch the session user's items, even with a forged user id", async () => {
    const forged = { ...title, userId: "victim" };
    await addToWatchlist(forged);
    await removeFromWatchlist(forged);
    await setWatchStatus(forged, "WATCHED");
    expect(watchlistItem.createMany).toHaveBeenCalledWith({ data: mine, skipDuplicates: true });
    expect(watchlistItem.deleteMany).toHaveBeenCalledWith({ where: mine });
    expect(watchlistItem.updateMany).toHaveBeenCalledWith({
      where: mine,
      data: { status: "WATCHED" },
    });
  });

  it("report a title that is not on the watchlist", async () => {
    watchlistItem.updateMany.mockResolvedValue({ count: 0 });
    expect(await setWatchStatus(title, "WATCHED")).toMatchObject({ ok: false });
  });

  it.each([
    {},
    { mediaType: "person", id: 1 },
    { mediaType: "tv", id: -1 },
    { mediaType: "tv", id: "1" },
    null,
  ])("reject the invalid title %j", async (input) => {
    expect(await addToWatchlist(input as TitleRef)).toMatchObject({ ok: false });
    expect(watchlistItem.createMany).not.toHaveBeenCalled();
  });

  it("reject an invalid status", async () => {
    expect(await setWatchStatus(title, "DROPPED" as never)).toMatchObject({ ok: false });
    expect(watchlistItem.updateMany).not.toHaveBeenCalled();
  });
});
