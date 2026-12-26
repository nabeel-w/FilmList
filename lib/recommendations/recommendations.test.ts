import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ask } from "@/lib/chatgpt/ask";
import { getAccessToken } from "@/lib/chatgpt/session";
import type { PrismaClient } from "@/lib/generated/prisma/client";
import { createTestDatabase, createTestUser } from "@/lib/testing/database";
import { getSuggestions } from "./queries";
import { SITE_LIMIT, updateRecommendations } from "./update";

let database: PrismaClient;
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: () => database }));
vi.mock("@/lib/chatgpt/ask", () => ({ ask: vi.fn() }));
vi.mock("@/lib/chatgpt/session", () => ({ getAccessToken: vi.fn() }));

const summary = (id: number) => ({
  mediaType: "movie" as const,
  id,
  name: `Movie ${id}`,
  date: "2024-01-01",
  genres: ["Comedy"],
});
// Every title leads to 100 to 119.
vi.mock("@/lib/tmdb", () => ({
  getTitle: vi.fn(async (_mediaType: string, id: number) => ({
    ...summary(id),
    recommendations: Array.from({ length: 20 }, (_, index) => summary(100 + index)),
  })),
}));

const people = Array.from({ length: 40 }, (_, index) => `person${index}`);
const ana = people[0]!;

beforeAll(async () => {
  database = await createTestDatabase();
  for (const id of people) await createTestUser(database, id);
}, 30_000);

const save = (userId: string, ...ids: number[]) =>
  database.watchlistItem.createMany({
    data: ids.map((tmdbId) => ({ userId, tmdbId, mediaType: "MOVIE" as const })),
  });
const optIn = (userId: string) =>
  database.profile.create({ data: { userId, recommendations: true } });

beforeEach(async () => {
  await database.recommendationSet.deleteMany();
  await database.watchlistItem.deleteMany();
  await database.profile.deleteMany();
  await database.actionLimit.deleteMany();
  vi.mocked(getAccessToken).mockReset().mockResolvedValue("token");
  vi.mocked(ask)
    .mockReset()
    .mockResolvedValue({
      picks: [1, 2, 3, 4].map((number) => ({ number, reason: "Also  funny" })),
    });
});

describe("asking for suggestions", () => {
  it("needs the person's consent", async () => {
    await save(ana, 1, 2, 3);
    await updateRecommendations(ana);
    expect(ask).not.toHaveBeenCalled();
    await optIn(ana);
    await updateRecommendations(ana);
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it("sends only facts about titles", async () => {
    await optIn(ana);
    await save(ana, 1, 2, 3);
    await updateRecommendations(ana);
    const { input } = vi.mocked(ask).mock.calls[0]![0];
    expect(input).toContain("Movie 1, movie, 2024, Comedy (wants to watch)");
    expect(input).toContain("1. Movie 100, movie, 2024, Comedy");
    expect(input).not.toMatch(/person|example\.test|@/);
  });

  it("waits until enough has changed and a day has passed", async () => {
    await optIn(ana);
    await save(ana, 1, 2);
    await updateRecommendations(ana);
    expect(ask).not.toHaveBeenCalled();
    await save(ana, 3);
    await updateRecommendations(ana);
    await save(ana, 4, 5, 6);
    await updateRecommendations(ana);
    expect(ask).toHaveBeenCalledTimes(1);

    const old = new Date(Date.now() - 25 * 3_600_000);
    await database.recommendationSet.updateMany({ data: { createdAt: old } });
    await database.actionLimit.deleteMany();
    await updateRecommendations(ana);
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it("stays within the limits when everything happens at once", async () => {
    for (const id of people) {
      await optIn(id);
      await save(id, 1, 2, 3);
    }
    await Promise.all([...people, ...people, ...people].map(updateRecommendations));
    expect(ask).toHaveBeenCalledTimes(SITE_LIMIT.max);
  });

  it("does not count or ask without a connection", async () => {
    vi.mocked(getAccessToken).mockResolvedValue(null);
    await optIn(ana);
    await save(ana, 1, 2, 3);
    await updateRecommendations(ana);
    expect(ask).not.toHaveBeenCalled();
    expect(await database.actionLimit.count()).toBe(0);
  });
});

describe("showing suggestions", () => {
  beforeEach(async () => {
    await optIn(ana);
    await save(ana, 1, 2, 3);
  });

  it("uses TMDB's recommendations until there are picks, or if asking fails", async () => {
    vi.mocked(ask).mockResolvedValue(null);
    await updateRecommendations(ana);
    const { personal, titles } = await getSuggestions(ana);
    expect(personal).toBe(false);
    expect(titles).toHaveLength(12);
  });

  it("keeps only titles from the list, each one once", async () => {
    const numbers = [3, 3, 0, 999, -1, 1, 2, 5];
    vi.mocked(ask).mockResolvedValue({
      picks: numbers.map((number) => ({ number, reason: "  Also\nfunny " })),
    });
    await updateRecommendations(ana);
    const { personal, titles } = await getSuggestions(ana);
    expect(personal).toBe(true);
    expect(titles.map(({ title }) => title.id)).toEqual([102, 100, 101, 104]);
    expect(titles[0]!.reason).toBe("Also funny");
  });

  it("leaves out what was saved since, and hides the picks after opting out", async () => {
    vi.mocked(ask).mockResolvedValue({
      picks: [1, 2, 3, 4, 5].map((number) => ({ number, reason: "" })),
    });
    await updateRecommendations(ana);
    await save(ana, 100);
    const { titles } = await getSuggestions(ana);
    expect(titles.map(({ title }) => title.id)).toEqual([101, 102, 103, 104]);
    await database.profile.update({ where: { userId: ana }, data: { recommendations: false } });
    expect((await getSuggestions(ana)).personal).toBe(false);
  });

  it("shows nothing for an empty watchlist", async () => {
    await database.watchlistItem.deleteMany();
    expect(await getSuggestions(ana)).toEqual({ personal: false, titles: [] });
  });
});
