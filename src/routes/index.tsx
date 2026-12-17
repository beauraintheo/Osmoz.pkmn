import { createFileRoute } from "@tanstack/react-router";

import { ExpansionListPage, expansionListQueryOptions } from "@/features/expansions";
import { env } from "@/lib/env";

export const Route = createFileRoute("/")({
  component: ExpansionListPage,
  head: () => ({
    meta: [
      { title: `Extensions · ${env.VITE_APP_NAME}` },
      {
        content:
          "Découvrez les extensions Pokémon disponibles en français et parcourez leurs cartes.",
        name: "description",
      },
    ],
  }),
  loader: ({ context }) =>
    context.queryClient.query({ ...expansionListQueryOptions, staleTime: "static" }),
});
