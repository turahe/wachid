import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BlogArticleContent } from "../BlogArticleContent";
import type { ArticleBlock } from "../../../blog/types";

const content: ArticleBlock[] = [
  { type: "h2", id: "intro", text: "Intro heading" },
  { type: "p", text: "A paragraph." },
  { type: "ul", items: ["One", "Two"] },
  { type: "ol", items: ["First", "Second"] },
  { type: "blockquote", text: "A quoted line.", cite: "Notes" },
  { type: "code", language: "ts", code: "const ready = true;" },
  {
    type: "table",
    caption: "Signals",
    headers: ["Name", "Meaning"],
    rows: [["Lag", "Waiting work"]],
  },
  { type: "image", src: "/cover.png", alt: "Cover art", caption: "A caption" },
  { type: "embed", src: "/clip.mp4", title: "Clip", caption: "Embedded media" },
  { type: "h3", id: "sub", text: "Sub heading" },
  { type: "h4", id: "h4", text: "Fourth" },
  { type: "h5", id: "h5", text: "Fifth" },
  { type: "h6", id: "h6", text: "Sixth" },
];

describe("BlogArticleContent", () => {
  it("renders every supported article block", () => {
    render(<BlogArticleContent content={content} />);

    expect(screen.getByRole("heading", { level: 2, name: "Intro heading" })).toBeInTheDocument();
    expect(screen.getByText("A paragraph.")).toBeInTheDocument();
    expect(screen.getByText("One")).toBeInTheDocument();
    expect(screen.getByText("First")).toBeInTheDocument();
    expect(screen.getByText("A quoted line.")).toBeInTheDocument();
    expect(screen.getByText("Notes")).toBeInTheDocument();
    expect(screen.getByText("const ready = true;")).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("Signals")).toBeInTheDocument();
    expect(screen.getByAltText("Cover art")).toBeInTheDocument();
    expect(screen.getByText("A caption")).toBeInTheDocument();
    expect(screen.getByText("Embedded media")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 6, name: "Sixth" })).toBeInTheDocument();
  });
});
