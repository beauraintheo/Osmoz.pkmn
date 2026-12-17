import { describe, expect, it } from "vitest";

import { missingLines } from "./spacing";

describe("missingLines", () => {
  it("sépare les types des constantes, indépendamment des exports et de la longueur", () => {
    const code = [
      "const a = 1;",
      "const b = 2;",
      "export const id = a;",
      "const name = 'Mew';",
      "const card = {",
      "  id, name,",
      "};",
      "const count = b;",
      "type Card = typeof card;",
      "interface Deck { cards: Card[] }",
      "export type List = Deck[];",
      "export type Alias = List;",
      "export const total = count;",
      "export default card;",
    ].join("\n");

    expect(missingLines("schemas.ts", code)).toEqual([8, 12]);
  });

  it("laisse Biome regrouper les réexports", () => {
    const code = ['export { a } from "./a";', 'export type { B } from "./b";'];

    expect(missingLines("index.ts", code.join("\n"))).toEqual([]);
  });

  it("isole un bloc if/else sans séparer ses branches", () => {
    const code = [
      "function choose() {",
      "  const ready = check();",
      "  if (ready) {",
      "    start();",
      "  } else {",
      "    stop();",
      "  }",
      "  log();",
      "  return ready;",
      "}",
    ];

    expect(missingLines("example.ts", code.join("\n"))).toEqual([2, 7, 8]);
  });

  it("regroupe les constantes et les opérations asynchrones successives", () => {
    const code = [
      "const a = 1;",
      "const b = 2;",
      "const c = await read(a);",
      "const d = await read(b);",
      "await save(c);",
      "await save(d);",
      "const done = true;",
    ];

    expect(missingLines("example.ts", code.join("\n"))).toEqual([2, 4, 6]);
  });

  it("isole les actions multilignes et regroupe les assertions avec ou sans await", () => {
    const code = [
      'page.on("request", record);',
      'await page.route("/data", (route) =>',
      "  route.fulfill({ json: data }),",
      ");",
      'await page.goto("/");',
      "await link.click();",
      "await expect(link).toBeVisible();",
      "expect(requests).toHaveLength(1);",
      "await link.focus();",
    ].join("\n");

    expect(missingLines("home.spec.ts", code)).toEqual([1, 4, 6, 8]);
    expect(missingLines("home.ts", code)).toEqual([]);
  });

  it("sépare les éléments frères et les rendus conditionnels à chaque niveau", () => {
    const code = [
      "const view = (",
      "  <>",
      "    <main>",
      "      <Title />",
      "      {ready && <List />}",
      "    </main>",
      "    <Footer />",
      "  </>",
      ");",
    ];

    expect(missingLines("example.tsx", code.join("\n"))).toEqual([4, 6]);
  });

  it("laisse les enfants uniques, le texte en ligne et les lignes vides intacts", () => {
    const code = [
      "const view = (",
      "  <main>",
      "    <p><b>A</b> <i>B</i></p>",
      "",
      "    <p>",
      "      {name}",
      "      <strong>!</strong>",
      "    </p>",
      "  </main>",
      ");",
    ];

    expect(missingLines("example.tsx", code.join("\n"))).toEqual([]);
  });

  it("préserve les espaces existants, les commentaires et le texte JSX", () => {
    const code = [
      "const view = <pre>if (x) run();",
      "return x;</pre>;",
      "",
      "if (visible) show(view);",
      "// Conserver cette explication",
      "finish();",
    ];

    expect(missingLines("example.tsx", code.join("\n"))).toEqual([]);
  });
});
