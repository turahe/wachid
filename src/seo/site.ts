export const SITE_NAME = "Nur Wachid — Senior Software Engineer";
export const DEFAULT_TITLE = "Nur Wachid — Senior Software Engineer | Systems, Infrastructure & AI";
export const DEFAULT_DESCRIPTION =
  "Senior software engineer designing and shipping production distributed systems, infrastructure, and AI engineering. Portfolio of architecture, reliability, and systems depth work.";
export const WORLD_TITLE = "Nur Wachid — Scroll World · Systems · Infrastructure · AI";
export const BLOG_TITLE = "Notes from the stack · Nur Wachid";
export const BLOG_DESCRIPTION =
  "Essays on queues, failure, caches, and the systems that have to keep working after the diagram is forgotten.";
export const KEYWORDS = [
  "senior software engineer",
  "systems engineer",
  "distributed systems",
  "backend engineering",
  "infrastructure",
  "ai engineering",
  "site reliability",
  "cloud architecture",
  "portfolio",
];

export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const port = process.env.PORT || "3000";
  return `http://127.0.0.1:${port}`;
}
