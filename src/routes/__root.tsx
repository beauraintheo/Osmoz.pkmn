import { TanStackDevtools } from "@tanstack/react-devtools";
import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools";
import { createRootRouteWithContext, HeadContent, Link, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import type { ReactElement } from "react";

import { ThemeToggle } from "@/components/ThemeToggle";
import { env } from "@/lib/env";
import type { RouterContext } from "@/router";

import "@/styles.css";

const RootLayout = (): ReactElement => (
  <>
    <HeadContent />

    <div className="grid min-h-dvh grid-rows-[auto_1fr]">
      <header className="border-b bg-background px-4 md:px-8">
        <div className="mx-auto flex h-14 max-w-310 items-center justify-between md:h-16">
          <Link
            aria-label={`Accueil · ${env.VITE_APP_NAME}`}
            className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            to="/"
          >
            <img
              alt={env.VITE_APP_NAME}
              className="h-11 w-auto md:h-13"
              height={192}
              src="/brand/logo.png"
              width={576}
            />
          </Link>

          <ThemeToggle />
        </div>
      </header>

      <Outlet />
    </div>

    <TanStackDevtools
      config={{ position: "bottom-right" }}
      plugins={[
        { name: "TanStack Router", render: <TanStackRouterDevtoolsPanel /> },
        { name: "TanStack Query", render: <ReactQueryDevtoolsPanel /> },
      ]}
    />
  </>
);

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  head: () => ({
    meta: [
      { title: env.VITE_APP_NAME },
      { content: `${env.VITE_APP_NAME}, application web.`, name: "description" },
    ],
  }),
});
