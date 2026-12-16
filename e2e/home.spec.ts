import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("affiche le catalogue local sans accès à TCGdex", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.route("**/catalog/fr/30th.json", (route) =>
    route.fulfill({
      json: {
        cards: [
          { id: "30th-R", image: null, name: "Mew", number: "R" },
          { id: "30th-c-001", image: null, name: "Pikachu", number: "001" },
        ],
        id: "30th",
        name: "30ᵉ Anniversaire",
      },
    }),
  );
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "30ᵉ Anniversaire" })).toBeVisible();
  await expect(page).toHaveTitle(/^30ᵉ Anniversaire · /);
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await expect(page.getByText("Mew · R")).toBeVisible();
  expect(requests.some((url) => url.includes("tcgdex.net"))).toBe(false);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
