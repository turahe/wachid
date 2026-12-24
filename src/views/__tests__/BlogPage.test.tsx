import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { loadListingFixtures } from "../../test/blogFixtures";
import BlogPage from "../BlogPage";

async function renderBlog(search = "", category = "All") {
  const { articles, categories } = await loadListingFixtures();
  return render(
    <BlogPage articles={articles} categories={categories} search={search} category={category} />,
  );
}

describe("BlogPage", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/blog");
  });

  it("shows the featured article and latest cards", async () => {
    await renderBlog();
    expect(
      await screen.findByRole("heading", { name: "The queue is a design decision" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Latest articles" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Load more articles" })).toBeInTheDocument();
  });

  it("filters articles by search", async () => {
    await renderBlog();
    await screen.findByRole("heading", { name: "The queue is a design decision" });
    fireEvent.change(screen.getByPlaceholderText("Search articles"), {
      target: { value: "cache" },
    });
    expect(
      await screen.findByRole("heading", { name: "The cache is a contract" }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "The queue is a design decision" }),
      ).not.toBeInTheDocument();
    });
  });

  it("filters articles by category", async () => {
    await renderBlog();
    await screen.findByRole("tab", { name: "AI" });
    fireEvent.click(screen.getByRole("tab", { name: "AI" }));
    expect(
      await screen.findByRole("heading", { name: "Agents need architecture, not just prompts" }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "The queue is a design decision" }),
      ).not.toBeInTheDocument();
    });
  });

  it("loads more articles", async () => {
    await renderBlog();
    await screen.findByRole("button", { name: "Load more articles" });
    expect(
      screen.queryByRole("heading", { name: "Schema is architecture" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Load more articles" }));
    expect(
      await screen.findByRole("heading", { name: "Schema is architecture" }),
    ).toBeInTheDocument();
  });

  it("shows an empty state when nothing matches", async () => {
    await renderBlog();
    await screen.findByPlaceholderText("Search articles");
    fireEvent.change(screen.getByPlaceholderText("Search articles"), {
      target: { value: "zzzz-no-match" },
    });
    expect(await screen.findByRole("status")).toHaveTextContent("No articles match that search");
  });
});
