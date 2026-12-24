import { ARTICLES } from "../blog/articles";
import type { Article, ArticleBlock } from "../blog/types";

const AUTHOR_ID = "06368311-27a5-40b1-a1f9-305e0fc5c757";

const CATEGORY_IDS: Record<string, string> = {
  Systems: "11111111-1111-4111-8111-111111111111",
  Reliability: "22222222-2222-4222-8222-222222222222",
  Infrastructure: "33333333-3333-4333-8333-333333333333",
  AI: "44444444-4444-4444-8444-444444444444",
};

function blockToMarkdown(block: ArticleBlock): string {
  switch (block.type) {
    case "h2":
    case "h3":
    case "h4":
    case "h5":
    case "h6":
      return `${"#".repeat(Number(block.type.slice(1)))} ${block.text}`;
    case "p":
      return block.text;
    case "ul":
      return block.items.map((item) => `- ${item}`).join("\n");
    case "ol":
      return block.items.map((item, index) => `${index + 1}. ${item}`).join("\n");
    case "blockquote":
      return `> ${block.text}`;
    case "code":
      return `\`\`\`${block.language ?? ""}\n${block.code}\n\`\`\``;
    case "table": {
      const header = `| ${block.headers.join(" | ")} |`;
      const divider = `| ${block.headers.map(() => "---").join(" | ")} |`;
      const rows = block.rows.map((row) => `| ${row.join(" | ")} |`);
      return [header, divider, ...rows].join("\n");
    }
    case "image":
      return `![${block.alt}](${block.src}${block.caption ? ` "${block.caption}"` : ""})`;
    case "embed":
      return block.title;
    default:
      return "";
  }
}

function articleToPost(article: Article) {
  return {
    id: article.id,
    authorId: AUTHOR_ID,
    categoryId: CATEGORY_IDS[article.category] ?? null,
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    content: article.content.map(blockToMarkdown).join("\n\n"),
    coverImageMediaId: null,
    status: "published",
    commentPolicy: "open",
    publishedAt: `${article.published_at}T00:00:00Z`,
    createdAt: `${article.published_at}T00:00:00Z`,
    updatedAt: `${article.updated_at}T00:00:00Z`,
  };
}

function json(data: unknown, status = 200, extra: Record<string, unknown> = {}) {
  return new Response(
    JSON.stringify({ ok: status < 400, code: status === 404 ? 4040001 : 2000001, data, ...extra }),
    {
      status,
      headers: { "Content-Type": "application/json" },
    },
  );
}

function notFound(message: string) {
  return new Response(
    JSON.stringify({
      ok: false,
      code: 4040001,
      error: { code: "not_found", message },
      meta: { requestId: "test" },
    }),
    { status: 404, headers: { "Content-Type": "application/json" } },
  );
}

function publishedPosts() {
  return ARTICLES.filter((article) => article.status === "published")
    .slice()
    .sort((a, b) => b.published_at.localeCompare(a.published_at))
    .map(articleToPost);
}

export function installBlogApiMock(): void {
  const originalFetch = globalThis.fetch.bind(globalThis);

  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(raw, "http://localhost");
    if (!url.pathname.startsWith("/api/v1/")) {
      return originalFetch(input, init);
    }

    if (url.pathname === "/api/v1/categories") {
      return json({
        items: Object.entries(CATEGORY_IDS).map(([name, id]) => ({
          id,
          name,
          slug: name.toLowerCase(),
        })),
      });
    }

    if (url.pathname === `/api/v1/users/${AUTHOR_ID}`) {
      return json({
        id: AUTHOR_ID,
        username: "nurwachid",
        fullName: "Nur Wachid",
        displayName: "Nur Wachid",
        bio: "Senior Software Engineer",
      });
    }

    const seoMatch = url.pathname.match(/^\/api\/v1\/posts\/([^/]+)\/seo-meta$/);
    if (seoMatch) {
      const article = ARTICLES.find((item) => item.slug === decodeURIComponent(seoMatch[1]));
      if (!article) return notFound("Post not found");
      return json({
        title: article.seo_title,
        metaDescription: article.seo_description,
      });
    }

    const postMatch = url.pathname.match(/^\/api\/v1\/posts\/([^/]+)$/);
    if (postMatch) {
      const post = publishedPosts().find((item) => item.slug === decodeURIComponent(postMatch[1]));
      if (!post) return notFound("Post not found");
      return json(post);
    }

    if (url.pathname === "/api/v1/posts") {
      const search = url.searchParams.get("q")?.trim().toLowerCase() ?? "";
      const categoryId = url.searchParams.get("categoryId") ?? "";
      const page = Number(url.searchParams.get("page") ?? "1");
      const perPage = Number(url.searchParams.get("perPage") ?? "20");
      const filtered = publishedPosts().filter((post) => {
        if (categoryId && post.categoryId !== categoryId) return false;
        if (!search) return true;
        const haystack = `${post.title} ${post.excerpt} ${post.content}`.toLowerCase();
        return haystack.includes(search);
      });
      const start = (page - 1) * perPage;
      const items = filtered.slice(start, start + perPage);
      const lastPage = Math.max(1, Math.ceil(filtered.length / perPage));
      return json(items, 200, {
        links: { first: null, last: null, prev: null, next: null },
        meta: {
          requestId: "test",
          currentPage: page,
          lastPage,
          perPage,
          total: filtered.length,
        },
      });
    }

    return notFound("Not found");
  };
}
