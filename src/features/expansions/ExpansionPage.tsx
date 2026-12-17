import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams, useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactElement } from "react";

import { CardGrid } from "./components/CardGrid/CardGrid";
import { expansionQueryOptions } from "./queries";

export const ExpansionPage = (): ReactElement => {
  const { expansionId } = useParams({ from: "/extensions/$expansionId/" });
  const router = useRouter();
  const fromList = useLocation({ select: (location) => location.state.fromExpansionList });
  const { data: expansion } = useSuspenseQuery(expansionQueryOptions(expansionId));

  return (
    <main className="min-h-dvh bg-album p-2 md:p-3 lg:p-4 xl:p-5">
      <div className="mx-auto max-w-310">
        <div className="mb-3 flex min-h-12 items-center gap-3 pr-14">
          <Link
            aria-label="Retour aux extensions"
            className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-card focus-visible:outline-2 focus-visible:outline-foreground"
            onClick={(event): void => {
              if (
                fromList &&
                !event.metaKey &&
                !event.ctrlKey &&
                !event.shiftKey &&
                !event.altKey &&
                event.button === 0
              ) {
                event.preventDefault();
                router.history.back();
              }
            }}
            to="/"
          >
            <ArrowLeft aria-hidden="true" />
          </Link>

          <h1 className="font-bold text-xl tracking-tight">{expansion.name}</h1>
        </div>

        <CardGrid key={expansionId} cards={expansion.cards} />
      </div>
    </main>
  );
};
