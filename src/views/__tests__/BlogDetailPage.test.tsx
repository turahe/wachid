import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { loadArticleFixtures } from "../../test/blogFixtures";
import ArticleMissingPage from "../ArticleMissingPage";
import BlogDetailPage from "../BlogDetailPage";

describe("BlogDetailPage", () => {
  it("renders a published article with reading tools", async () => {
    const { article, related, adjacent } = await loadArticleFixtures(
      "the-queue-is-a-design-decision",
    );
    expect(article).not.toBeNull();
    render(<BlogDetailPage article={article!} related={related} adjacent={adjacent} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "The queue is a design decision" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Table of contents" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Reading progress" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Blog" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Related articles" })).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Previous and next articles" }),
    ).toBeInTheDocument();
  });

  it("shows a not-found state for an unknown slug", () => {
    render(<ArticleMissingPage />);
    expect(screen.getByRole("heading", { name: "Article not found" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Blog" })).toBeInTheDocument();
  });
});
