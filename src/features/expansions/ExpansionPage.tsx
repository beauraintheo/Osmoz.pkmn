import { useSuspenseQuery } from "@tanstack/react-query";
import type { ReactElement } from "react";

import { CardGrid } from "./components/CardGrid";
import { expansionQueryOptions, featuredExpansionId } from "./queries";

export const ExpansionPage = (): ReactElement => {
  const { data: expansion } = useSuspenseQuery(expansionQueryOptions(featuredExpansionId));

  return (
    <main className="min-h-dvh bg-album px-4 py-8 sm:px-8 lg:py-14">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-6 font-extrabold text-4xl tracking-tight lg:mb-9 lg:text-5xl">
          {expansion.name}
        </h1>

        {expansion.availability === "available" ? (
          <CardGrid cards={expansion.cards} />
        ) : (
          <output>Les cartes de cette extension ne sont pas encore disponibles.</output>
        )}
      </div>
    </main>
  );
};
