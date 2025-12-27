"use client";

/**
 * Token Blog Page (GitBook style)
 * Main page component with 3-column layout
 */

import { Box, IconButton, Icon, ScrollArea } from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { BookOpen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useNavigation } from "@/hooks/useNavigation";
import { BlogContentArea } from "../components/BlogContentArea";
import { TableOfContents } from "../components/TableOfContents";
import { MobileArticleSelector } from "../components/MobileArticleSelector";
import { blogArticles, blogNavSections } from "../data/blogArticles";
import { BlogArticle } from "../types";

interface TokenBlogPageProps {
  initialArticleSlug?: string;
}

export const TokenBlogPage = ({ initialArticleSlug }: TokenBlogPageProps = {}) => {
  const { setActive } = useNavigation();
  const router = useRouter();

  // Find initial article by slug or use first article
  const initialArticle = initialArticleSlug
    ? blogArticles.find(a => a.slug === initialArticleSlug) || blogArticles[0]
    : blogArticles[0];

  const [currentArticle, setCurrentArticle] = useState<BlogArticle>(initialArticle);
  const [isMobileSelectorOpen, setIsMobileSelectorOpen] = useState(false);

  // Set active navigation item (only once on mount, don't run on updates)
  useEffect(() => {
    setActive("docs");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update current article when initialArticleSlug changes
  useEffect(() => {
    const article = initialArticleSlug
      ? blogArticles.find(a => a.slug === initialArticleSlug) || blogArticles[0]
      : blogArticles[0];
    console.log('Article changed to:', article.slug);
    setCurrentArticle(article);
  }, [initialArticleSlug]);

  const handleArticleSelect = (articleId: string) => {
    const article = blogArticles.find(a => a.id === articleId);
    if (article && article.slug !== currentArticle.slug) {
      console.log('Navigating to:', `/docs/${article.category}/${article.slug}`);
      // Use Next.js router for navigation
      router.push(`/docs/${article.category}/${article.slug}`);
    }
  };

  return (
    <Box position="relative" minHeight="100vh" bg="transparent">
      {/* Main Content Area */}
      <Box px={{ base: 4, lg: 8 }} py={{ base: 6, lg: 8 }}>
        <BlogContentArea article={currentArticle} onArticleChange={handleArticleSelect} />
      </Box>

      {/* Desktop: Right Blog Navigation Sidebar */}
      <Box display={{ base: "none", lg: "block" }}>
        <TableOfContents
          sections={blogNavSections}
          currentArticleId={currentArticle.id}
          onArticleSelect={handleArticleSelect}
        />
      </Box>

      {/* Mobile: Floating Article Selector Button */}
      <Box display={{ base: "block", lg: "none" }}>
        <IconButton
          position="fixed"
          bottom="90px"
          left="20px"
          size="lg"
          bg="teal.500"
          color="white"
          borderRadius="full"
          onClick={() => setIsMobileSelectorOpen(true)}
          _hover={{ bg: "teal.600" }}
          _active={{ bg: "teal.700" }}
          boxShadow="0 4px 12px rgba(0, 0, 0, 0.3)"
          zIndex={1500}
        >
          <BookOpen size={24} />
        </IconButton>
      </Box>

      {/* Mobile: Article Selector Bottom Sheet */}
      {isMobileSelectorOpen && (
        <>
          {/* Overlay */}
          <Box
            position="fixed"
            top={0}
            left={0}
            right={0}
            bottom={0}
            bg="rgba(0, 0, 0, 0.7)"
            zIndex={1999}
            onClick={() => setIsMobileSelectorOpen(false)}
          />

          {/* Bottom Sheet */}
          <MobileArticleSelector
            sections={blogNavSections}
            currentArticleId={currentArticle.id}
            onArticleSelect={handleArticleSelect}
            onClose={() => setIsMobileSelectorOpen(false)}
          />
        </>
      )}
    </Box>
  );
};
