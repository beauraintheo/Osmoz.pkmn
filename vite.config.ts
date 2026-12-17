import { readFileSync } from "node:fs";

import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import { listExpansions } from "./scripts/catalog/list.ts";
import { catalogDir } from "./scripts/catalog/storage.ts";

const listPath = `${catalogDir}/expansions.json`;
const catalogList = (): string => JSON.stringify(listExpansions("public"));

export default defineConfig(({ mode }) => ({
  build: mode === "front" ? { copyPublicDir: false, outDir: "dist-front" } : {},
  plugins: [
    {
      configureServer(server): void {
        server.middlewares.use(`/${listPath}`, (_request, response) => {
          response.setHeader("Content-Type", "application/json");
          response.end(catalogList());
        });
      },
      generateBundle(): void {
        if (mode === "front") {
          this.emitFile({
            fileName: "robots.txt",
            source: readFileSync("public/robots.txt"),
            type: "asset",
          });

          return;
        }

        this.emitFile({ fileName: listPath, source: catalogList(), type: "asset" });
      },
      name: "local-expansions",
    },
    devtools(),
    tanstackRouter({ autoCodeSplitting: true, target: "react" }),
    viteReact(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  resolve: { tsconfigPaths: true },
}));
