import type { CatalogExpansion } from "@osmoztcg/catalog/schemas";
import { createFileRoute } from "@tanstack/react-router";

import { ExpansionPage, expansionQueryOptions } from "@/features/expansions";
import { env } from "@/lib/env";
import type { RouterContext } from "@/router";

export const Route = createFileRoute("/extensions/$expansionId/")({
  component: ExpansionPage,
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} · ${env.VITE_APP_NAME}` },
          {
            content: `Parcourez les ${loaderData.cards.length} cartes de l’extension ${loaderData.name}.`,
            name: "description",
          },
        ]
      : [],
  }),
  loader: ({
    context,
    params,
  }: {
    context: RouterContext;
    params: { expansionId: string };
  }): Promise<CatalogExpansion> =>
    context.queryClient.query({
      ...expansionQueryOptions(params.expansionId),
      staleTime: "static",
    }),
});
