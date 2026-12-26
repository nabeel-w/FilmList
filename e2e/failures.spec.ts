import { expect, test } from "./support";

test("a title that does not exist", async ({ page }) => {
  await page.goto("/movie/404");
  await expect(page.getByRole("heading", { name: "Nothing here" })).toBeVisible();
});

test("a title that cannot be loaded keeps the site around it", async ({ page }) => {
  await page.goto("/movie/500");
  await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Watchlist" }).filter({ visible: true })).toHaveCount(
    1,
  );
});

test("nothing moves for people who prefer less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Trending movies" })).toBeVisible();
  // Animations still run, but for 0.01 ms, so one can be seen just as it starts.
  const countMoving = () =>
    page.evaluate(
      () =>
        document.getAnimations().filter((animation) => animation.playState === "running").length,
    );
  await expect.poll(countMoving).toBe(0);
});
