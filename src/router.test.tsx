import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { expansionListQueryOptions, expansionQueryOptions } from "@/features/expansions";

import { router } from "./router";

vi.mock("@tanstack/react-devtools", () => ({ TanStackDevtools: () => null }));
vi.mock("@/components/ThemeToggle", () => ({ ThemeToggle: () => null }));

it("restaure le focus sur 151 au retour à la liste", async () => {
  const user = userEvent.setup();
  const queryClient = new QueryClient();
  const expansion = { id: "sv03.5", name: "151" };

  queryClient.setQueryData(expansionListQueryOptions.queryKey, [expansion]);
  queryClient.setQueryData(expansionQueryOptions(expansion.id).queryKey, {
    ...expansion,
    cards: [{ id: "sv03.5-001", image: null, name: "Bulbizarre", number: "001" }],
  });
  router.update({
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  const link = await screen.findByRole("link", { name: "151" });

  expect(screen.getByRole("contentinfo")).toHaveTextContent("Une création de Théo");

  link.focus();

  await user.keyboard("{Enter}");

  const back = await screen.findByRole("link", { name: "Retour aux extensions" });

  await waitFor(() => expect(back).toHaveFocus());
  await user.keyboard("{Enter}");

  const restored = await screen.findByRole("link", { name: "151" });

  await waitFor(() => expect(restored).toHaveFocus());

  expect(restored).toHaveAttribute("href", "/extensions/sv03.5");
  expect(screen.getByRole("link", { name: /^Accueil · / })).toHaveAttribute("href", "/");
});
