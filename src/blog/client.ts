export class BlogApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "BlogApiError";
    this.status = status;
  }
}

export interface ApiEnvelope<T> {
  ok: boolean;
  code?: number;
  data?: T;
  links?: {
    first?: string | null;
    last?: string | null;
    prev?: string | null;
    next?: string | null;
  };
  meta?: {
    requestId?: string;
    currentPage?: number;
    lastPage?: number;
    perPage?: number;
    total?: number;
  };
  error?: {
    code?: string;
    message?: string;
  };
}

export interface ApiPost {
  id: string;
  authorId: string;
  categoryId: string | null;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageMediaId: string | null;
  status: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  tags?: Array<{ id?: string; name?: string; slug?: string } | string>;
}

export interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
}

export interface ApiSeoMeta {
  title?: string;
  metaDescription?: string;
  canonical?: string;
  robots?: string;
}

export interface ApiPublicProfile {
  id: string;
  username: string;
  fullName?: string;
  displayName?: string;
  bio?: string;
}

export interface PaginatedPosts {
  items: ApiPost[];
  page: number;
  lastPage: number;
  total: number;
}

const DEFAULT_BASE = "/api/v1";

function trimSlash(value: string): string {
  return value.replace(/\/$/, "");
}

export function blogPublicApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_BLOG_API_URL?.trim();
  return trimSlash(configured && configured.length > 0 ? configured : DEFAULT_BASE);
}

export function blogApiBase(): string {
  if (typeof window !== "undefined") {
    return blogPublicApiBase();
  }

  const serverConfigured = process.env.BLOG_API_URL?.trim();
  if (serverConfigured) return trimSlash(serverConfigured);

  const publicConfigured = process.env.NEXT_PUBLIC_BLOG_API_URL?.trim();
  if (publicConfigured?.startsWith("http")) return trimSlash(publicConfigured);

  const origin = trimSlash(process.env.BLOG_API_ORIGIN || "http://127.0.0.1:8080");
  return `${origin}/api/v1`;
}

function requestUrl(path: string, query?: Record<string, string | number | undefined>): URL {
  const joined = `${blogApiBase()}${path}`;
  const url = /^https?:\/\//.test(joined)
    ? new URL(joined)
    : new URL(joined, typeof window === "undefined" ? "http://localhost" : window.location.origin);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  return url;
}

function errorMessage(body: ApiEnvelope<unknown> | null, fallback: string): string {
  return body?.error?.message?.trim() || fallback;
}

type BlogFetchInit = RequestInit & {
  next?: { revalidate?: number | false };
};

export async function apiGet<T>(
  path: string,
  query?: Record<string, string | number | undefined>,
): Promise<{
  data: T;
  envelope: ApiEnvelope<T>;
  status: number;
}> {
  const url = requestUrl(path, query);
  const init: BlogFetchInit =
    typeof window === "undefined"
      ? { headers: { Accept: "application/json" }, next: { revalidate: 60 } }
      : { headers: { Accept: "application/json" }, cache: "no-store" };

  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new BlogApiError("Could not reach the blog API.", 0);
  }

  let body: ApiEnvelope<T> | null = null;
  try {
    body = (await response.json()) as ApiEnvelope<T>;
  } catch {
    body = null;
  }

  if (response.status === 404) {
    throw new BlogApiError(errorMessage(body, "Not found"), 404);
  }

  if (!response.ok || body?.ok === false || body?.data === undefined) {
    throw new BlogApiError(
      errorMessage(body, "The blog API request failed."),
      response.status || 500,
    );
  }

  return { data: body.data, envelope: body, status: response.status };
}

export async function apiGetOptional<T>(path: string): Promise<T | null> {
  try {
    const result = await apiGet<T>(path);
    return result.data;
  } catch (error) {
    if (error instanceof BlogApiError && error.status === 404) return null;
    throw error;
  }
}
