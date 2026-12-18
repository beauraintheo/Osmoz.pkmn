import { TanStackDevtools } from "@tanstack/react-devtools";
import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools";
import { HeadContent, Link, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import type { ReactElement } from "react";

import { env } from "@/lib/env";

import { ThemeToggle } from "./ThemeToggle";

export const AppLayout = (): ReactElement => (
  <>
    <HeadContent />

    <div className="grid min-h-dvh grid-rows-[auto_1fr_auto]">
      <header className="border-b px-4 md:px-8">
        <div className="mx-auto flex h-16 max-w-content items-center justify-between gap-2 md:h-20">
          <Link
            aria-label={`Accueil · ${env.VITE_APP_NAME}`}
            className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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

      <footer className="border-t px-4 py-4 text-muted-foreground text-sm md:px-8" />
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
