import { createFileRoute } from "@tanstack/react-router";

import {
  type Expansion,
  ExpansionPage,
  expansionQueryOptions,
  featuredExpansionId,
} from "@/features/expansions";
import { env } from "@/lib/env";
import type { RouterContext } from "@/router";

export const Route = createFileRoute("/")({
  component: ExpansionPage,
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} · ${env.VITE_APP_NAME}` },
          {
            content: `Parcourez les ${loaderData.cardCount} cartes de l’extension ${loaderData.name} dans l’ordre de leur numéro.`,
            name: "description",
          },
        ]
      : [],
  }),
  loader: ({ context }: { context: RouterContext }): Promise<Expansion> =>
    context.queryClient.query({
      ...expansionQueryOptions(featuredExpansionId),
      staleTime: "static",
    }),
});
