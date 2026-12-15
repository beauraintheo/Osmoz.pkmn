import { createFileRoute } from "@tanstack/react-router";

import { WelcomePage } from "@/features/welcome";
import { env } from "@/lib/env";

export const Route = createFileRoute("/")({
  component: WelcomePage,
  head: () => ({
    meta: [{ title: `Accueil · ${env.VITE_APP_NAME}` }],
  }),
});
