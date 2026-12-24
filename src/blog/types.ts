export type ArticleStatus = "published" | "draft";

export type ArticleBlock =
  | { type: "h2" | "h3" | "h4" | "h5" | "h6"; id: string; text: string }
  | { type: "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "blockquote"; text: string; cite?: string }
  | { type: "code"; code: string; language?: string }
  | { type: "table"; caption?: string; headers: string[]; rows: string[][] }
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "embed"; src: string; title: string; caption?: string };

export interface ArticleAuthor {
  name: string;
  role: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  subtitle: string;
  content: ArticleBlock[];
  cover_image: string;
  author: ArticleAuthor;
  category: string;
  tags: string[];
  published_at: string;
  updated_at: string;
  reading_time: number;
  seo_title: string;
  seo_description: string;
  status: ArticleStatus;
  featured?: boolean;
}

export interface ArticleQuery {
  search?: string;
  category?: string;
}
