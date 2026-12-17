import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const checkAccessibility = async (page: Page): Promise<void> => {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
};

test("affiche le catalogue local sans accès à TCGdex", async ({ page }) => {
  const requests: string[] = [];
  const cards = [
    { id: "30th-R", image: null, name: "Mew", number: "R" },
    { id: "30th-c-001", image: null, name: "Pikachu", number: "001" },
  ];

  page.on("request", (request) => requests.push(request.url()));

  await page.route("**/catalog/fr/30th.json", (route) =>
    route.fulfill({ json: { cards, id: "30th", name: "30ᵉ Anniversaire" } }),
  );

  await page.goto("/extensions/30th");

  await expect(page.getByRole("heading", { level: 1, name: "30ᵉ Anniversaire" })).toBeVisible();
  await expect(page).toHaveTitle(/^30ᵉ Anniversaire · /);
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await expect(page.getByText("Mew")).toBeVisible();

  expect(requests.some((url) => url.includes("tcgdex.net"))).toBe(false);

  await checkAccessibility(page);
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

  await page.goto("/extensions/30th");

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
    await page.goto("/extensions/30th");

    const trigger = page.getByRole("button", { name: "Agrandir Noeunoeuf · 001" });
    const tile = page.getByRole("listitem").filter({ has: trigger });

    await trigger.hover();

    await expect(tile).toHaveCSS("scale", "1.04");

    await page.mouse.move(0, 0);

    await expect(tile).toHaveCSS("scale", "none");

    await trigger.focus();
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog", { name: "Aperçu de la carte" });
    const image = dialog.getByRole("img", { name: "Noeunoeuf · 001" });

    await expect(image).toBeVisible();

    const bounds = await image.boundingBox();

    expect(bounds?.width).toBeCloseTo(Math.min(width * 0.9, (height * 0.85 * 245) / 337), 0);

    await checkAccessibility(page);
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

test("parcourt le catalogue au clavier et retrouve le lien actif au retour", async ({ page }) => {
  const image = `/catalog/fr/images/${"a".repeat(64)}.webp`;
  const expansion = { id: "sv03.5", name: "151" };

  await page.route("**/catalog/fr/expansions.json", (route) =>
    route.fulfill({ json: [{ code: "MEW", logo: image, ...expansion }] }),
  );

  await page.route("**/catalog/fr/sv03.5.json", (route) =>
    route.fulfill({
      json: {
        ...expansion,
        cards: Array.from({ length: 7 }, (_, i) => ({
          id: `card-${i}`,
          image,
          name: "Carte",
          number: String(i + 1),
        })),
      },
    }),
  );

  await page.route("**/catalog/fr/images/*", (route) =>
    route.fulfill({
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="245" height="337"/>',
      contentType: "image/svg+xml",
    }),
  );

  await page.setViewportSize({ height: 844, width: 390 });
  await page.goto("/");

  const link = page.getByRole("link", { name: "151" });

  await expect(link).toBeVisible();

  const logo = link.locator("img");

  await link.hover({ position: { x: 8, y: 30 } });

  await expect(logo).toHaveCSS("scale", "1.05");

  await page.mouse.move(0, 0);

  await expect(logo).toHaveCSS("scale", "none");

  await checkAccessibility(page);

  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");

  await expect(link).toBeFocused();
  await expect(logo).toHaveCSS("scale", "1.05");

  await page.keyboard.press("Enter");

  const back = page.getByRole("link", { name: "Retour aux extensions" });

  await expect(back).toBeFocused();

  await page.keyboard.press("Tab");

  const first = page.getByRole("button", { name: "Agrandir Carte · 1" });
  const firstTile = page.getByRole("listitem").filter({ has: first });
  const second = page.getByRole("button", { name: "Agrandir Carte · 2" });
  const secondTile = page.getByRole("listitem").filter({ has: second });

  await expect(first).toBeFocused();
  await expect(firstTile).toHaveCSS("outline-style", "solid");
  await expect(first).toHaveCSS("outline-style", "none");

  await second.hover();

  await expect(first).toBeFocused();
  await expect(firstTile).toHaveCSS("outline-style", "none");
  await expect(firstTile).toHaveCSS("scale", "none");
  await expect(secondTile).toHaveCSS("scale", "1.04");

  await page.keyboard.press("ArrowDown");

  await expect(secondTile).toHaveCSS("scale", "none");
  await expect(
    page
      .getByRole("listitem")
      .filter({ has: page.getByRole("button", { name: "Agrandir Carte · 4" }) }),
  ).toHaveCSS("outline-style", "solid");
  await expect(page.getByRole("button", { name: "Agrandir Carte · 4" })).toBeFocused();

  await page.keyboard.press("Space");

  await expect(page.getByRole("dialog")).toBeVisible();

  await page.keyboard.press("ArrowRight");

  await expect(page.getByRole("dialog").getByRole("img", { name: "Carte · 5" })).toBeVisible();

  await page.keyboard.press("Escape");

  await expect(page.getByRole("button", { name: "Agrandir Carte · 5" })).toBeFocused();

  await page.keyboard.press("Shift+Tab");

  await expect(back).toBeFocused();

  await page.keyboard.press("Enter");

  await expect(link).toBeFocused();
});
