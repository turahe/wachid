import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LegalPage from "../LegalPage";

describe("LegalPage", () => {
  it("renders privacy sections and a link to the policy", () => {
    render(<LegalPage kind="privacy" />);
    expect(screen.getByRole("heading", { level: 1, name: "Privacy" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "On this page" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "site policy" })).toHaveAttribute("href", "/policy");
    expect(
      within(screen.getByRole("navigation", { name: "Blog" })).getByRole("link", {
        name: "Privacy",
      }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("renders policy sections and a link to privacy", () => {
    render(<LegalPage kind="policy" />);
    expect(screen.getByRole("heading", { level: 1, name: "Policy" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "privacy page" })).toHaveAttribute("href", "/privacy");
    expect(
      within(screen.getByRole("navigation", { name: "Blog" })).getByRole("link", {
        name: "Policy",
      }),
    ).toHaveAttribute("aria-current", "page");
  });
});
