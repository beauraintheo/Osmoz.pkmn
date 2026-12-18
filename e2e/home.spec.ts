import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

import pokemon151 from "../packages/catalog/node/fixtures/151.json" with { type: "json" };

const checkAccessibility = async (page: Page): Promise<void> => {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
};

test("affiche le catalogue local sans accès à TCGdex", async ({ page }) => {
  const requests: string[] = [];
  const cards = [
    { id: "sv03.5-151", image: null, name: "Mew", number: "151" },
    { id: "sv03.5-025", image: null, name: "Pikachu", number: "025" },
  ];

  page.on("request", (request) => requests.push(request.url()));

  await page.route("**/catalog/fr/sv03.5.json", (route) =>
    route.fulfill({ json: { cards, id: "sv03.5", name: "151" } }),
  );

  await page.goto("/extensions/sv03.5");

  await expect(page.getByRole("heading", { level: 1, name: "151" })).toBeVisible();
  await expect(page).toHaveTitle(/^151 · /);
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await expect(page.getByText("Mew")).toBeVisible();

  expect(requests.some((url) => url.includes("tcgdex.net"))).toBe(false);

  await checkAccessibility(page);
});

test("adapte les colonnes et les gouttières à la largeur de l’écran", async ({ page }) => {
  const cards = Array.from({ length: 7 }, (_, index) => ({
    id: `sv03.5-${index}`,
    image: null,
    name: "Noadkoko d’Alola",
    number: String(index),
  }));

  await page.route("**/catalog/fr/sv03.5.json", (route) =>
    route.fulfill({ json: { cards, id: "sv03.5", name: "151" } }),
  );

  await page.goto("/extensions/sv03.5");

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

const mock151 = async (page: Page): Promise<void> => {
  const image = `/catalog/fr/images/${"a".repeat(64)}.webp`;
  const expansion = { id: "sv03.5", name: "151" };

  await page.route("**/catalog/fr/expansions.json", (route) =>
    route.fulfill({ json: [{ code: "MEW", logo: image, ...expansion }] }),
  );

  await page.route("**/catalog/fr/sv03.5.json", (route) =>
    route.fulfill({
      json: {
        ...expansion,
        cards: pokemon151.cards.map(({ id, localId, name }) => ({
          id,
          image,
          name,
          number: localId,
          rarity: localId === "003" ? "Double rare" : "Commune",
          variants: localId === "003" ? ["holo"] : ["normal", "reverse"],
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
};

for (const [colorScheme, width, height] of [
  ["light", 390, 844],
  ["dark", 1440, 900],
] as const) {
  test(`agrandit la carte et revient à la grille en thème ${colorScheme}`, async ({ page }) => {
    await mock151(page);
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ height, width });
    await page.goto("/");

    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(1);

    await page.getByRole("link", { name: "151" }).click();

    const banner = page.getByRole("banner");
    const brand = banner.getByRole("img");

    await expect(banner.getByRole("button")).toHaveAccessibleName(/changer de thème/i);
    await expect(banner.getByRole("link")).toHaveAttribute("href", "/");
    await expect(brand).toBeVisible();
    await expect(brand).toHaveJSProperty("naturalWidth", 576);

    const trigger = page.getByRole("button", { name: "Agrandir Bulbizarre · 001" });
    const tile = page.getByRole("listitem").filter({ has: trigger });

    await trigger.hover();

    await expect(tile).toHaveCSS("scale", "1.04");

    await page.mouse.move(0, 0);

    await expect(tile).toHaveCSS("scale", "none");

    await trigger.focus();
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog", { name: "Aperçu de la carte" });
    const image = dialog.getByRole("img", { name: "Bulbizarre · 001" });

    await expect(image).toBeVisible();

    await expect
      .poll(async () => (await image.boundingBox())?.width)
      .toBeCloseTo(Math.min(width * 0.9, (height * 0.78 * 245) / 337), 0);

    await checkAccessibility(page);
    await page.keyboard.press("Escape");

    await expect(trigger).toBeFocused();

    await trigger.click();

    await dialog
      .getByRole("button", { name: "Fermer l’aperçu" })
      .click({ position: { x: width - 35, y: 35 } });

    await expect(dialog).toBeHidden();

    const other = page.getByRole("main").getByRole("button").last();

    await other.scrollIntoViewIfNeeded();

    const scroll = await page.evaluate(() => window.scrollY);

    await expect(other).toBeInViewport({ ratio: 1 });

    await other.click();

    await expect(dialog).toBeVisible();

    await page.mouse.click(5, height / 2);

    await expect(dialog).toBeHidden();
    expect(await page.evaluate(() => window.scrollY)).toBe(scroll);

    await expect(page.getByRole("contentinfo")).toContainText("Une création de Théo");

    await checkAccessibility(page);
  });
}

test("parcourt le catalogue au clavier et retrouve le lien actif au retour", async ({ page }) => {
  await mock151(page);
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

  await expect(page.getByRole("banner").getByRole("link", { name: /^Accueil · / })).toBeFocused();

  await page.keyboard.press("Tab");

  await expect(page.getByRole("button", { name: /changer de thème/i })).toBeFocused();

  await page.keyboard.press("Tab");

  await expect(link).toBeFocused();
  await expect(logo).toHaveCSS("scale", "1.05");

  await page.keyboard.press("Enter");

  const back = page.getByRole("link", { name: "Retour aux extensions" });

  await expect(back).toBeFocused();

  await page.keyboard.press("Tab");

  const first = page.getByRole("button", { name: "Agrandir Bulbizarre · 001" });
  const firstTile = page.getByRole("listitem").filter({ has: first });
  const second = page.getByRole("button", { name: "Agrandir Herbizarre · 002" });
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
      .filter({ has: page.getByRole("button", { name: "Agrandir Salamèche · 004" }) }),
  ).toHaveCSS("outline-style", "solid");
  await expect(page.getByRole("button", { name: "Agrandir Salamèche · 004" })).toBeFocused();

  await page.keyboard.press("Space");

  await expect(page.getByRole("dialog")).toBeVisible();

  await page.keyboard.press("ArrowRight");

  await expect(
    page.getByRole("dialog").getByRole("img", { name: "Reptincel · 005" }),
  ).toBeVisible();

  await page.keyboard.press("Escape");

  await expect(page.getByRole("button", { name: "Agrandir Reptincel · 005" })).toBeFocused();

  await page.keyboard.press("Shift+Tab");

  await expect(back).toBeFocused();

  await page.keyboard.press("Enter");

  await expect(link).toBeFocused();
});

test("incline la carte et respecte la réduction des animations", async ({ page }) => {
  await mock151(page);
  await page.goto("/extensions/sv03.5");
  await page.getByRole("button", { name: /Agrandir .* · 003/ }).click();

  const dialog = page.getByRole("dialog");
  const card = dialog.locator('.card[data-rarity="none"]');

  await expect(card).toBeVisible();
  await expect(dialog.getByRole("group", { name: "Version de la carte" })).toHaveCount(0);

  const box = await card.boundingBox();

  if (!box) {
    throw new Error("Carte absente");
  }

  const opacity = (): Promise<number> =>
    card.evaluate((element) =>
      Number(getComputedStyle(element).getPropertyValue("--card-opacity")),
    );

  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.25);
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.3);

  await expect.poll(opacity).toBeGreaterThan(0.2);
  await expect(card.locator(".card__rotator")).toHaveCSS("transform", /matrix3d/);

  await page.mouse.move(0, 0);

  await expect.poll(opacity, { timeout: 15_000 }).toBeLessThan(0.05);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.75);
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.7);

  await expect.poll(opacity).toBeLessThan(0.05);

  await checkAccessibility(page);
});

test("change de version pour une carte commune", async ({ page }) => {
  await mock151(page);
  await page.goto("/extensions/sv03.5");
  await page.getByRole("button", { name: /Agrandir .* · 001/ }).click();

  const dialog = page.getByRole("dialog");
  const reverse = dialog.getByRole("button", { name: "Reverse" });

  await expect(dialog.getByRole("button", { name: "Normale" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(dialog.locator(".card")).toHaveAttribute("data-rarity", "common");

  await reverse.click();

  await expect(reverse).toHaveAttribute("aria-pressed", "true");
  await expect(dialog.locator(".card")).toHaveAttribute("data-rarity", "common reverse holo");
  await expect(dialog).toBeVisible();

  await checkAccessibility(page);
});
