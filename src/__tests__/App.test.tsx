import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HomeWorld from "../components/HomeWorld";
import { loadArticleFixtures, loadListingFixtures } from "../test/blogFixtures";
import BlogPage from "../views/BlogPage";
import BlogDetailPage from "../views/BlogDetailPage";
import LegalPage from "../views/LegalPage";
import NotFoundPage from "../views/NotFoundPage";

vi.mock("../sections/PortfolioWorld", () => ({
  default: () => <div>World mock</div>,
}));

describe("page surfaces", () => {
  it("renders the world on the homepage", async () => {
    window.history.replaceState(null, "", "/");
    render(<HomeWorld />);
    expect(await screen.findByText("World mock")).toBeInTheDocument();
    expect(window.location.hash).toBe("#/world");
  });

  it("renders the blog listing", async () => {
    window.history.replaceState(null, "", "/blog");
    const { articles, categories } = await loadListingFixtures();
    render(<BlogPage articles={articles} categories={categories} />);
    expect(screen.getByRole("heading", { name: "Notes from the stack" })).toBeInTheDocument();
  });

  it("renders an article", async () => {
    const { article, related, adjacent } = await loadArticleFixtures("readiness-is-not-liveness");
    expect(article).not.toBeNull();
    render(<BlogDetailPage article={article!} related={related} adjacent={adjacent} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Readiness is not liveness" }),
    ).toBeInTheDocument();
  });

  it("renders a missing-page state", () => {
    render(<NotFoundPage />);
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });

  it("renders the privacy page", () => {
    render(<LegalPage kind="privacy" />);
    expect(screen.getByRole("heading", { level: 1, name: "Privacy" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Theme stored on your device" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Legal" })).toBeInTheDocument();
  });

  it("renders the policy page", () => {
    render(<LegalPage kind="policy" />);
    expect(screen.getByRole("heading", { level: 1, name: "Policy" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Browsing is not an engagement" }),
    ).toBeInTheDocument();
  });
});
