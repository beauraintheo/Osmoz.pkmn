import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { env } from "@/lib/env";

import { WelcomeCard } from "./WelcomeCard";

describe("WelcomeCard", () => {
  it("renders the title and every stack item", () => {
    render(<WelcomeCard />);

    expect(screen.getByRole("heading", { name: env.VITE_APP_NAME })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "React 19",
      "TanStack Router",
      "TanStack Query",
      "Tailwind CSS",
      "shadcn/ui",
      "Zod",
    ]);
    expect(screen.getByRole("link", { name: "Documentation" })).toHaveAttribute(
      "href",
      "https://tanstack.com/router",
    );
  });
});
