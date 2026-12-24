import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import JsonLd from "../JsonLd";

describe("JsonLd", () => {
  it("renders person, website, and breadcrumb structured data", () => {
    const { container } = render(
      <JsonLd
        description="Why a queue is a contract."
        canonicalPath="/blog/the-queue-is-a-design-decision"
        article={{
          headline: "The queue is a design decision",
          datePublished: "2026-01-01",
          dateModified: "2026-01-02",
          authorName: "Nur Wachid",
          image: "/og.svg",
          section: "Systems",
          tags: ["queues"],
        }}
      />,
    );

    const payloads = [...container.querySelectorAll('script[type="application/ld+json"]')].map(
      (node) => JSON.parse(node.textContent ?? "{}"),
    );
    expect(payloads.map((item) => item["@type"])).toEqual([
      "Person",
      "WebSite",
      "BreadcrumbList",
      "Article",
    ]);
    expect(payloads[3].headline).toBe("The queue is a design decision");
  });
});
