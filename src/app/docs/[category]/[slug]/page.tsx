/**
 * Dynamic Blog Article Page
 * Handles routes like /docs/tokenomics/token-distribution
 */

import { notFound } from "next/navigation";
import { TokenBlogPage } from "@/components/features/token/pages/TokenBlogPage";
import { blogArticles } from "@/components/features/token/data/blogArticles";

interface PageProps {
  params: Promise<{
    category: string;
    slug: string;
  }>;
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { category, slug } = await params;

  // Find the article by slug
  const article = blogArticles.find(a => a.slug === slug);

  // If article not found, show 404
  if (!article) {
    notFound();
  }

  // Verify category matches
  if (article.category !== category) {
    notFound();
  }

  return <TokenBlogPage initialArticleSlug={slug} />;
}
