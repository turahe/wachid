export class BlogApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'BlogApiError';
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

const DEFAULT_BASE = '/api/v1';

export function blogApiBase(): string {
  const configured = import.meta.env.VITE_BLOG_API_URL?.trim();
  return (configured && configured.length > 0 ? configured : DEFAULT_BASE).replace(/\/$/, '');
}

function errorMessage(body: ApiEnvelope<unknown> | null, fallback: string): string {
  return body?.error?.message?.trim() || fallback;
}

export async function apiGet<T>(path: string, query?: Record<string, string | number | undefined>): Promise<{
  data: T;
  envelope: ApiEnvelope<T>;
  status: number;
}> {
  const url = new URL(`${blogApiBase()}${path}`, typeof window === 'undefined' ? 'http://localhost' : window.location.origin);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === '') continue;
      url.searchParams.set(key, String(value));
    }
  }

  let response: Response;
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' } });
  } catch {
    throw new BlogApiError('Could not reach the blog API.', 0);
  }

  let body: ApiEnvelope<T> | null = null;
  try {
    body = (await response.json()) as ApiEnvelope<T>;
  } catch {
    body = null;
  }

  if (response.status === 404) {
    throw new BlogApiError(errorMessage(body, 'Not found'), 404);
  }

  if (!response.ok || body?.ok === false || body?.data === undefined) {
    throw new BlogApiError(errorMessage(body, 'The blog API request failed.'), response.status || 500);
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
