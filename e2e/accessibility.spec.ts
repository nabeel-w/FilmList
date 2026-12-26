import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, saveTitle, signUp, test } from "./support";

async function expectAccessible(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("main h1")).toHaveCount(1);
  await expect(page.locator("main [role=status][aria-label^=Loading]")).toHaveCount(0);
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  const problems = violations.map(
    ({ id, impact, nodes }) => `${impact} ${id}: ${nodes.map((node) => node.target).join(" | ")}`,
  );
  expect.soft(problems, path).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect.soft(overflow, `${path} is too wide`).toBeLessThanOrEqual(0);
}

for (const path of [
  "/",
  "/search",
  "/search?q=nothing+matches",
  "/movie/1",
  "/tv/1",
  "/movie/404",
  "/movie/500",
  "/sign-in",
  "/sign-up",
  "/support",
  "/privacy",
  "/terms",
]) {
  test(`${path} is accessible`, ({ page }) => expectAccessible(page, path));
}

test("account pages are accessible", async ({ page }) => {
  test.slow();
  const username = await signUp(page, "ana");
  await saveTitle(page, "/movie/1");
  await page.goto("/lists/new");
  await page.getByLabel("Name").fill("Friday frights");
  await page.getByRole("button", { name: "Create list" }).click();
  await expect(page.getByRole("heading", { name: "Friday frights" })).toBeVisible();
  const list = new URL(page.url()).pathname;
  for (const path of [
    "/watchlist",
    "/lists",
    "/lists/new",
    list,
    `${list}/edit`,
    "/friends",
    "/settings",
    `/u/${username}`,
  ]) {
    await expectAccessible(page, path);
  }
});

test("the keyboard reaches the content first", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#content")).toBeFocused();
});
