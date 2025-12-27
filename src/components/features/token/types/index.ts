/**
 * Token Blog Types
 */

export interface BlogCategory {
  id: string;
  label: string;
  icon?: string;
}

export interface BlogArticle {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  content: string;
  publishedAt: string;
  updatedAt?: string;
  author?: {
    name: string;
    avatar?: string;
  };
  tags?: string[];
  readTime?: number; // minutes
}

export interface BlogNavSection {
  id: string;
  title: string;
  articles: BlogArticle[];
  collapsed?: boolean;
}

export interface TableOfContentsItem {
  id: string;
  title: string;
  level: number; // h2, h3, h4
  children?: TableOfContentsItem[];
}
