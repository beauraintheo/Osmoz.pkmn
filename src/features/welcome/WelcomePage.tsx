import type { ReactElement } from "react";

import { StatusPagesNav } from "./components/StatusPagesNav";
import { WelcomeCard } from "./components/WelcomeCard";

export const WelcomePage = (): ReactElement => (
  <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
    <WelcomeCard />
    <StatusPagesNav />
  </main>
);
