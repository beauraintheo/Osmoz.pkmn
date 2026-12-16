import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("home", () => {
  test("renders the featured series from the API", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1, name: "151" })).toBeVisible();
    await expect(page).toHaveTitle(/^151 · /);
    await expect(page.getByRole("listitem")).toHaveCount(207);
    await expect(page.getByRole("main").getByRole("button")).toHaveCount(0);
  });

  test("has no detectable accessibility violations", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "151" })).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
