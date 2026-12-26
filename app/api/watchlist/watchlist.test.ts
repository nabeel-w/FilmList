import { getServerSession } from "next-auth/next";
import { beforeEach, describe, expect, it, vi } from "vitest";
import User from "@/models/users";
import { PATCH, POST } from "./add/route";
import { GET } from "./get/route";

vi.mock("next-auth/next", () => ({ getServerSession: vi.fn() }));
vi.mock("@/lib/auth", () => ({ authOptions: {} }));
vi.mock("@/utils/database", () => ({ connectToDB: vi.fn() }));
vi.mock("@/models/users", () => ({ default: { findById: vi.fn(), updateOne: vi.fn() } }));

const request = (body: unknown) =>
  new Request("http://localhost/api/watchlist/add", { method: "POST", body: JSON.stringify(body) });

beforeEach(() => {
  vi.mocked(User.findById).mockReset();
  vi.mocked(User.updateOne).mockReset();
  vi.mocked(getServerSession)
    .mockReset()
    .mockResolvedValue({ user: { id: "session-user" } });
});

describe("watchlist API", () => {
  it("rejects every method without a session", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    const body = { movieId: 42, userId: "victim" };
    const responses = await Promise.all([GET(), POST(request(body)), PATCH(request(body))]);
    expect(responses.map((response) => response.status)).toEqual([401, 401, 401]);
    expect(User.findById).not.toHaveBeenCalled();
    expect(User.updateOne).not.toHaveBeenCalled();
  });

  it("ignores a user id in the body and uses the session user", async () => {
    vi.mocked(User.updateOne).mockResolvedValue({ matchedCount: 1 } as never);
    const body = { movieId: 42, userId: "victim" };
    await POST(request(body));
    await PATCH(request(body));
    for (const [filter] of vi.mocked(User.updateOne).mock.calls) {
      expect(filter).toMatchObject({ _id: "session-user" });
    }
    expect(User.updateOne).toHaveBeenCalledTimes(2);
  });

  it.each([{}, { movieId: { $ne: null } }, { movieId: "abc" }, null])(
    "rejects the invalid body %j",
    async (body) => {
      expect((await POST(request(body))).status).toBe(400);
      expect(User.updateOne).not.toHaveBeenCalled();
    },
  );
});
