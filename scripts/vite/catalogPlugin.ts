import { createReadStream } from "node:fs";
import { extname } from "node:path";

import { catalogFile, isCatalogSource, listExpansions } from "@osmoztcg/catalog/node";
import { catalogDir } from "@osmoztcg/catalog/schemas";
import type { Connect, Plugin } from "vite";

const contentTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".json": "application/json",
  ".png": "image/png",
  ".webp": "image/webp",
};

const serveCatalog =
  (root: string): Connect.NextHandleFunction =>
  (request, response): void => {
    const path = request.url?.split("?")[0] ?? "/";

    if (path === "/expansions.json") {
      response
        .writeHead(200, { "Cache-Control": "no-store", "Content-Type": "application/json" })
        .end(JSON.stringify(listExpansions(root)));

      return;
    }

    const file = catalogFile(root, path);

    if (!file) {
      response.writeHead(404).end();

      return;
    }

    response.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Type": contentTypes[extname(file)] ?? "application/octet-stream",
    });
    createReadStream(file).pipe(response);
  };

export const catalogPlugin: Plugin = {
  configurePreviewServer(server): void {
    server.middlewares.use(`/${catalogDir}`, serveCatalog(server.config.root));
  },
  configureServer(server): void {
    const { root } = server.config;

    server.watcher.on("all", (event, path) => {
      if (event !== "unlinkDir" && isCatalogSource(root, path)) {
        server.ws.send({ type: "full-reload" });
      }
    });
    server.middlewares.use(`/${catalogDir}`, serveCatalog(root));
  },
  name: "local-catalog",
};
