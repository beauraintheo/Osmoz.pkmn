import { createRootRouteWithContext } from "@tanstack/react-router";

import { AppLayout } from "@/components/AppLayout";
import { env } from "@/lib/env";
import type { RouterContext } from "@/router";

import "@/styles.css";

export const Route = createRootRouteWithContext<RouterContext>()({
  component: AppLayout,
  head: () => ({
    meta: [
      { title: env.VITE_APP_NAME },
      { content: `${env.VITE_APP_NAME}, application web.`, name: "description" },
    ],
  }),
});
