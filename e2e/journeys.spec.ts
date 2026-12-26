import { expect, newVisitor, saveTitle, signUp, test } from "./support";

test("a visitor finds a title and sees where to watch it", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Trending movies" })).toBeVisible();

  await page.goto("/search");
  await page.getByLabel("Genre").selectOption("Comedy");
  await expect(page).toHaveURL("/search?genre=35");
  await page.getByRole("searchbox").pressSequentially("bakery 3");
  await expect(page).toHaveURL("/search?q=bakery+3");
  await page.getByLabel("Type").selectOption("Movies");
  await expect(page.getByRole("link", { name: /Midnight Bakery 3 TV/ })).toHaveCount(0);
  await page.getByRole("link", { name: /Midnight Bakery 3 Movie/ }).click();

  await expect(page).toHaveURL("/movie/3");
  const where = page.getByRole("complementary");
  await expect(where.getByAltText("Stream India")).toBeVisible();
  await page.getByLabel("Your country").selectOption("United States");
  await expect(where.getByAltText("Rent America")).toBeVisible();

  await page.getByRole("link", { name: "Sign in to save" }).click();
  await expect(page).toHaveURL(/\/sign-in/);
});

test("someone keeps a watchlist and decides who sees it", async ({ page, browser }) => {
  const username = await signUp(page, "ana");
  await saveTitle(page, "/movie/1");
  await saveTitle(page, "/tv/2");
  await page.goto("/watchlist");
  await page.getByLabel("Status of The Last Matinee 1").selectOption("Watched");
  await page.getByLabel("Status", { exact: true }).selectOption("Watched");
  await expect(page).toHaveURL("/watchlist?status=WATCHED");
  await expect(page.getByRole("heading", { name: "The Last Matinee 1" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Salt and Static 2" })).toBeHidden();

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Because of your watchlist" })).toBeVisible();

  const visitor = await newVisitor(browser);
  await visitor.goto(`/u/${username}`);
  await expect(visitor.getByRole("heading", { name: username })).toBeVisible();
  await expect(visitor.getByText("The Last Matinee 1")).toHaveCount(0);

  await page.goto("/settings");
  const visibility = page.getByRole("switch", { name: "Public watchlist" });
  await visibility.click();
  await expect(visibility).toBeChecked();
  await expect(visibility).toBeEnabled();
  await visitor.reload();
  await expect(visitor.getByText("The Last Matinee 1").first()).toBeVisible();
});

test("two friends share a list", async ({ page: ana, browser }) => {
  const anaName = await signUp(ana, "ana");
  const max = await newVisitor(browser);
  const maxName = await signUp(max, "max");

  await max.goto(`/u/${anaName}`);
  await max.getByRole("button", { name: "Add friend" }).click();
  await expect(max.getByRole("button", { name: "Add friend" })).toBeHidden();
  await ana.goto("/friends");
  await ana.getByRole("button", { name: `Accept ${maxName}` }).click();
  await expect(ana.getByRole("heading", { name: "Your people" })).toBeVisible();

  await ana.goto("/lists/new");
  await ana.getByLabel("Name").fill("Friday frights");
  await ana.getByRole("button", { name: "Create list" }).click();
  await expect(ana.getByRole("heading", { name: "Friday frights" })).toBeVisible();
  const list = new URL(ana.url()).pathname;

  await max.goto(list);
  await expect(max.getByRole("heading", { name: "Nothing here" })).toBeVisible();

  await ana.goto(`${list}/edit`);
  await ana.getByRole("button", { name: `Add ${maxName} to the list` }).click();
  await expect(ana.getByLabel(`What ${maxName} can do`)).toBeVisible();

  await max.goto("/movie/1");
  await max.getByRole("button", { name: "Add to list" }).click();
  const choice = max.getByRole("menuitemcheckbox", { name: "Friday frights" });
  await choice.click();
  await expect(choice).toBeChecked();
  await ana.goto(list);
  await expect(ana.getByRole("heading", { name: "The Last Matinee 1" })).toBeVisible();
  await expect(ana.getByRole("main").getByText(maxName)).toHaveCount(2); // member, and who added it
});
