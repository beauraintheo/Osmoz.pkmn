import type { ReactElement } from "react";

export const PendingPage = (): ReactElement => (
  <main aria-busy="true" className="flex items-center justify-center p-8">
    <output className="text-muted-foreground">Chargement…</output>
  </main>
);
