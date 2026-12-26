import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";
import { redrawImage } from "./images";

vi.mock("server-only", () => ({}));

const size = { width: 64, height: 64 };
const photo = sharp({ create: { width: 200, height: 100, channels: 3, background: "#ff5722" } });

describe("redrawImage", () => {
  it.each(["jpeg", "png", "webp"] as const)("turns a %s into a square WebP", async (format) => {
    const result = await redrawImage(await photo.clone().toFormat(format).toBuffer(), size);
    expect(await sharp(result!).metadata()).toMatchObject({ format: "webp", ...size });
  });

  it("drops metadata such as the location", async () => {
    const tagged = await photo
      .clone()
      .withExif({ IFD0: { Copyright: "secret-place" } })
      .jpeg()
      .toBuffer();
    expect(tagged.includes("secret-place")).toBe(true);
    const result = await redrawImage(tagged, size);
    expect(result!.includes("secret-place")).toBe(false);
    expect((await sharp(result!).metadata()).exif).toBeUndefined();
  });

  it.each([
    ["an SVG", '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>'],
    ["HTML", "<script>alert(1)</script>"],
    ["a broken PNG", "\x89PNG\r\n\x1a\nnope"],
    ["an empty file", ""],
  ])("rejects %s", async (_, content) => {
    expect(await redrawImage(Buffer.from(content, "latin1"), size)).toBeNull();
  });

  it("rejects an image with too many pixels", async () => {
    const huge = await sharp({
      create: { width: 5000, height: 5000, channels: 3, background: "#fff" },
    })
      .png()
      .toBuffer();
    expect(await redrawImage(huge, size)).toBeNull();
  });
});
