import type { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";

import { queryClient } from "@/lib/queryClient";
import { ErrorPage } from "@/pages/ErrorPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { PendingPage } from "@/pages/PendingPage";
import { routeTree } from "@/routeTree.gen";

export type RouterContext = {
  queryClient: QueryClient;
};

export const router = createRouter({
  context: { queryClient },
  defaultErrorComponent: ErrorPage,
  defaultNotFoundComponent: NotFoundPage,
  defaultPendingComponent: PendingPage,
  defaultPreload: "intent",
  defaultPreloadStaleTime: 0,
  routeTree,
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface HistoryState {
    fromExpansionList?: boolean;
  }

  interface Register {
    router: typeof router;
  }
}

router.subscribe("onRendered", ({ fromLocation, toLocation }) => {
  if (!fromLocation || fromLocation.pathname === toLocation.pathname || toLocation.hash) {
    return;
  }

  const main = document.querySelector("main");
  const previousLink = Array.from(main?.querySelectorAll("a") ?? []).find(
    (link) => link.pathname === fromLocation.pathname,
  );

  previousLink?.focus({ preventScroll: true });
});
