import { useSuspenseQuery } from "@tanstack/react-query";
import type { ReactElement } from "react";

import { ExpansionList } from "./components/ExpansionList";
import { expansionListQueryOptions } from "./queries";

export const ExpansionListPage = (): ReactElement => {
  const { data } = useSuspenseQuery(expansionListQueryOptions);

  return (
    <main className="min-h-dvh bg-album px-4 py-6 md:px-8 md:py-12">
      <div className="mx-auto max-w-310">
        <h1 className="mb-6 pr-14 font-bold text-3xl tracking-tight md:mb-8 md:text-4xl">
          Extensions
        </h1>

        {data.length ? (
          <ExpansionList expansions={data} />
        ) : (
          <p>Aucune extension illustrée disponible.</p>
        )}
      </div>
    </main>
  );
};
