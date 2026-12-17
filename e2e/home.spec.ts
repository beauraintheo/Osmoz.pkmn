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
  await expect(page.getByText("Mew")).toBeVisible();
  expect(requests.some((url) => url.includes("tcgdex.net"))).toBe(false);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("adapte les colonnes et les gouttières à la largeur de l’écran", async ({ page }) => {
  const cards = Array.from({ length: 7 }, (_, index) => ({
    id: `30th-${index}`,
    image: null,
    name: "Noadkoko d’Alola",
    number: String(index),
  }));
  await page.route("**/catalog/fr/30th.json", (route) =>
    route.fulfill({ json: { cards, id: "30th", name: "30ᵉ Anniversaire" } }),
  );
  await page.goto("/");
  const grid = page.getByRole("list", { name: "Cartes de l’extension" });
  for (const [width, columns, gap] of [
    [390, 3, 6],
    [768, 4, 12],
    [1024, 5, 16],
    [1440, 6, 20],
  ] as const) {
    await page.setViewportSize({ height: 844, width });
    await expect(grid).toHaveCSS("gap", `${gap}px`);
    const firstRow = await grid.evaluate(
      (list) =>
        Array.from(list.children).filter(
          (item) => item.getBoundingClientRect().top === list.getBoundingClientRect().top,
        ).length,
    );
    expect(firstRow).toBe(columns);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

for (const [colorScheme, width, height] of [
  ["light", 390, 844],
  ["dark", 1440, 900],
] as const) {
  test(`agrandit la carte et revient à la grille en thème ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ height, width });
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Agrandir Noeunoeuf · 001" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Aperçu de la carte" });
    const image = dialog.getByRole("img", { name: "Noeunoeuf · 001" });
    await expect(image).toBeVisible();
    const bounds = await image.boundingBox();
    expect(bounds?.width).toBeCloseTo(Math.min(width * 0.9, (height * 0.85 * 245) / 337), 0);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await trigger.click();
    await dialog
      .getByRole("button", { name: "Fermer l’aperçu" })
      .click({ position: { x: width - 35, y: 35 } });
    await expect(dialog).toBeHidden();
    const other = page.getByRole("button").last();
    await other.scrollIntoViewIfNeeded();
    const scroll = await page.evaluate(() => window.scrollY);
    await other.click();
    await expect(dialog).toBeVisible();
    await page.mouse.click(5, height / 2);
    await expect(dialog).toBeHidden();
    expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  });
}
