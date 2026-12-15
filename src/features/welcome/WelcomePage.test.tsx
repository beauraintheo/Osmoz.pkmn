import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithRouter } from "@/test/renderWithRouter";

import { WelcomePage } from "./WelcomePage";

describe("WelcomePage", () => {
  it("renders the welcome card and the status pages nav", async () => {
    renderWithRouter(<WelcomePage />);

    expect(await screen.findByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Pages d'état" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });
});
