import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, it, vi } from "vitest";

import { runSync } from "./cli";

it("refuse un identifiant inconnu, une option invalide ou un import hors ligne sans données", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  const mock = vi.spyOn(globalThis, "fetch");

  onTestFinished(() => {
    mock.mockRestore();
  });

  await expect(runSync(root, ["../../foo"])).rejects.toThrow("Extension inconnue");
  await expect(runSync(root, ["30th", "sv03.5"])).rejects.toThrow("une seule extension");
  await expect(runSync(root, ["--offlin"])).rejects.toThrow();
  await expect(runSync(root, ["--lang", "ja"])).rejects.toThrow("--lang");
  await expect(runSync(root, ["--offline", "sv03.5"])).rejects.toThrow("Aucun import local");
  expect(mock).not.toHaveBeenCalled();
});
