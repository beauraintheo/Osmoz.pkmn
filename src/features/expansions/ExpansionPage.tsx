import { useSuspenseQuery } from "@tanstack/react-query";
import type { ReactElement } from "react";

import { CardGrid } from "./components/CardGrid";
import { expansionQueryOptions, featuredExpansionId } from "./queries";

export const ExpansionPage = (): ReactElement => {
  const { data: expansion } = useSuspenseQuery(expansionQueryOptions(featuredExpansionId));

  return (
    <main className="min-h-dvh bg-album p-2 md:p-3 lg:p-4 xl:p-5">
      <div className="mx-auto max-w-310">
        <h1 className="sr-only">{expansion.name}</h1>

        <CardGrid cards={expansion.cards} />
      </div>
    </main>
  );
};
