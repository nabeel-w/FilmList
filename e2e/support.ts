import { randomInt, randomUUID } from "node:crypto";
import { test as base, expect, type Browser, type Page } from "@playwright/test";

const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

/** Posters do not exist, and each visitor needs their own address for the sign-up limit. */
async function prepare(page: Page) {
  await page.route(/_next\/image.*image\.tmdb\.org/, (route) =>
    route.fulfill({ contentType: "image/png", body: PIXEL }),
  );
  const address = `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}`;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": address });
}

export const test = base.extend({
  page: async ({ page }, provide) => {
    await prepare(page);
    await provide(page);
  },
});
export { expect };

/** A second visitor with the same kind of screen. */
export async function newVisitor(browser: Browser): Promise<Page> {
  const { contextOptions, ...device } = test.info().project.use;
  const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch, baseURL } = device;
  const context = await browser.newContext({
    ...contextOptions,
    ...{ viewport, userAgent, deviceScaleFactor, isMobile, hasTouch, baseURL },
  });
  const page = await context.newPage();
  await prepare(page);
  return page;
}

/** Creates an account and returns its username. */
export async function signUp(page: Page, prefix: string): Promise<string> {
  const username = `${prefix}_${randomUUID().slice(0, 8)}`;
  await page.goto("/sign-up?next=/watchlist");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Email").fill(`${username}@example.test`);
  await page.getByLabel("Password").fill(randomUUID());
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL("/watchlist");
  return username;
}

export async function saveTitle(page: Page, path: string) {
  await page.goto(path);
  await page.getByRole("button", { name: "Add to watchlist" }).click();
  await expect(page.getByRole("button", { name: "Remove from watchlist" })).toBeEnabled();
}
