import { existsSync, globSync } from "node:fs";
import { basename, relative } from "node:path";

const files = globSync("{src/features,src/hooks,src/lib,scripts/vite,packages}/**/*.ts", {
  exclude: ["**/node_modules/**", "**/dist/**", "**/coverage/**"],
});
const EXEMPT = new Set(["index.ts"]);

const needsTest = (file: string): boolean => {
  const name = basename(file);

  return !name.endsWith(".test.ts") && !name.endsWith(".d.ts") && !EXEMPT.has(name);
};

const testPathOf = (file: string): string => file.replace(/\.ts$/, ".test.ts");

const missing = files
  .filter(needsTest)
  .filter((file) => !existsSync(testPathOf(file)))
  .map((file) => `  - ${relative(process.cwd(), file)}`);

if (missing.length > 0) {
  console.error(["Missing test file for:", ...missing].join("\n"));
  process.exit(1);
}
