import { expect, test } from "@playwright/test";

test.describe("blog", () => {
  test("lists featured and latest articles", async ({ page }) => {
    await page.goto("/blog");
    await expect(page.getByRole("heading", { name: "Notes from the stack" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Schema is architecture" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Latest articles" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Load more articles" })).toBeVisible();
  });

  test("searches, filters, and loads more articles", async ({ page }) => {
    await page.goto("/blog");
    await page.getByPlaceholder("Search articles").fill("cache");
    await expect(page.getByRole("heading", { name: "The cache is a contract" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "The queue is a design decision" })).toHaveCount(
      0,
    );

    await page.getByPlaceholder("Search articles").fill("");
    await page.getByRole("tab", { name: "AI" }).click();
    await expect(
      page.getByRole("heading", { name: "Agents need architecture, not just prompts" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "The cache is a contract" })).toHaveCount(0);

    await page.getByRole("tab", { name: "All" }).click();
    await page.getByRole("button", { name: "Load more articles" }).click();
    await expect(
      page.getByRole("heading", { name: "The queue is a design decision" }),
    ).toBeVisible();
  });

  test("opens an article by slug with SEO metadata", async ({ page }) => {
    await page.goto("/blog/the-queue-is-a-design-decision");
    await expect(
      page.getByRole("heading", { level: 1, name: "The queue is a design decision" }),
    ).toBeVisible();
    await expect(page).toHaveTitle(/The queue is a design decision/);
    await expect(page.getByRole("navigation", { name: "Table of contents" })).toBeVisible();
    await expect(page.getByRole("progressbar", { name: "Reading progress" })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/blog\/the-queue-is-a-design-decision$/,
    );
    await expect(page.locator('meta[property="og:type"]').first()).toHaveAttribute(
      "content",
      "article",
    );
    await expect(page.locator('meta[property="og:type"][content="website"]')).toHaveCount(0);
    await page.getByRole("link", { name: "Back to Blog" }).click();
    await expect(page).toHaveURL(/\/blog$/);
  });

  test("shows a not-found state for an unknown slug", async ({ page }) => {
    await page.goto("/blog/does-not-exist");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Open the blog" })).toBeVisible();
  });

  test("supports browser back and forward between listing and article", async ({ page }) => {
    await page.goto("/blog");
    await page.getByRole("link", { name: "Read article" }).click();
    await expect(page).toHaveURL(/\/blog\/schema-is-architecture$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/blog$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/blog\/schema-is-architecture$/);
  });
});
