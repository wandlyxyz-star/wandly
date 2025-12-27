"use client";

/**
 * Blog Content Area
 * Main content with article and table of contents
 */

import { Box, VStack, Text, HStack, Icon, Button } from "@chakra-ui/react";
import { Calendar, Clock, User, ChevronLeft, ChevronRight } from "lucide-react";
import { BlogArticle } from "../types";
import ReactMarkdown from "react-markdown";
import { useSidebar } from "@/contexts/SidebarContext";
import { blogArticles } from "../data/blogArticles";
import { TokenDistributionTable, SummaryTable, TaxMechanismTable, ArbitrageTiersTable, StakingCards, BuyWandButton, SeasonOverviewCard } from "./BlogTables";
import { RoadmapTimeline } from "./RoadmapTimeline";
import { RoadmapVisual } from "./RoadmapVisual";

interface BlogContentAreaProps {
  article: BlogArticle;
  onArticleChange?: (articleId: string) => void;
}

export const BlogContentArea = ({ article, onArticleChange }: BlogContentAreaProps) => {
  const { sidebarWidth } = useSidebar();

  // Find current article index
  const currentIndex = blogArticles.findIndex(a => a.id === article.id);
  const prevArticle = currentIndex > 0 ? blogArticles[currentIndex - 1] : null;
  const nextArticle = currentIndex < blogArticles.length - 1 ? blogArticles[currentIndex + 1] : null;

  return (
    <Box
      data-content-area
      position={{ base: "relative", lg: "fixed" }}
      left={{ base: "0", lg: `${sidebarWidth}px` }}
      right={{ base: "0", lg: "320px" }} // TOC width + margin on desktop
      top={{ base: "0", lg: "80px" }} // Below banner (64px banner height + margin)
      bottom={{ base: "auto", lg: "0" }}
      overflowY={{ base: "visible", lg: "auto" }}
      pt={{ base: 0, lg: 8 }}
      pb={{ base: 0, lg: 8 }}
      px={{ base: 0, lg: 12 }}
      transition="left 0.3s ease"
      bg="transparent"
      className="custom-scrollbar"
    >
      <VStack align="stretch" gap={4} maxW="1000px">
        {/* Article Header */}
        <Box>
          <Text
            fontSize="3xl"
            fontWeight="600"
            color="white"
            className="coconat-demi"
            mb={3}
          >
            {article.title}
          </Text>

          <Text
            fontSize="lg"
            color="gray.400"
            className="coconat-regular-text"
            mb={4}
          >
            {article.description}
          </Text>

          {/* Meta Info */}
          <HStack gap={6} color="gray.500" fontSize="sm">
            <HStack gap={2}>
              <Icon>
                <Calendar size={16} />
              </Icon>
              <Text className="coconat-regular-text">
                {new Date(article.publishedAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </Text>
            </HStack>

            {article.readTime && (
              <HStack gap={2}>
                <Icon>
                  <Clock size={16} />
                </Icon>
                <Text className="coconat-regular-text">
                  {article.readTime} min read
                </Text>
              </HStack>
            )}

            {article.author && (
              <HStack gap={2}>
                <Icon>
                  <User size={16} />
                </Icon>
                <Text className="coconat-regular-text">
                  {article.author.name}
                </Text>
              </HStack>
            )}
          </HStack>
        </Box>

        {/* Divider */}
        <Box height="1px" bg="border.subtle" />

        {/* Article Content */}
        <Box
          className="blog-content"
          color="gray.200"
          lineHeight="1.8"
        >
          {article.id === "welcome" ? (
            <>
              <ReactMarkdown>{article.content.split('<!-- TABLE -->')[0]}</ReactMarkdown>
              <SummaryTable />
              <ReactMarkdown>{article.content.split('<!-- TABLE -->')[1]}</ReactMarkdown>
            </>
          ) : article.id === "distribution" ? (
            <>
              <ReactMarkdown>{article.content.split('<!-- TABLE -->')[0]}</ReactMarkdown>
              <TokenDistributionTable />
              <Box mt={10} >
                <ReactMarkdown>{article.content.split('<!-- TABLE -->')[1]}</ReactMarkdown>
              </Box>
            </>
          ) : article.id === "tax-mechanism" ? (
            <>
              <ReactMarkdown>{article.content.split('<!-- TAX_TABLE -->')[0]}</ReactMarkdown>
              <TaxMechanismTable />
              <ReactMarkdown>{article.content.split('<!-- TAX_TABLE -->')[1]}</ReactMarkdown>
            </>
          ) : article.id === "arbitrage-guide" ? (
            <>
              <ReactMarkdown>{article.content.split('<!-- ARBITRAGE_TIERS_TABLE -->')[0]}</ReactMarkdown>
              <ArbitrageTiersTable />
              <ReactMarkdown>{article.content.split('<!-- ARBITRAGE_TIERS_TABLE -->')[1]}</ReactMarkdown>
            </>
          ) : article.id === "staking-guide" ? (
            <>
              <ReactMarkdown>{article.content.split('<!-- SEASON_OVERVIEW_CARD -->')[0]}</ReactMarkdown>
              <SeasonOverviewCard />
              <ReactMarkdown>{article.content.split('<!-- SEASON_OVERVIEW_CARD -->')[1].split('<!-- STAKING_CARDS -->')[0]}</ReactMarkdown>
              <StakingCards />
              <ReactMarkdown>{article.content.split('<!-- STAKING_CARDS -->')[1].split('<!-- BUY_WAND_BUTTON -->')[0]}</ReactMarkdown>
              <BuyWandButton />
            </>
          ) : article.id === "roadmap" ? (
            <>
              <ReactMarkdown>{article.content}</ReactMarkdown>
              <RoadmapVisual />
            </>
          ) : (
            <ReactMarkdown>{article.content}</ReactMarkdown>
          )}
        </Box>

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <Box mt={8}>
            <HStack gap={2} flexWrap="wrap">
              {article.tags.map(tag => (
                <Box
                  key={tag}
                  px={3}
                  py={1}
                  bg="gray.800"
                  borderRadius="full"
                  fontSize="xs"
                  color="gray.400"
                  className="coconat-regular-text"
                >
                  {tag}
                </Box>
              ))}
            </HStack>
          </Box>
        )}

        {/* Article Navigation */}
        {(prevArticle || nextArticle) && (
          <Box mt={8} pt={8} borderTop="1px solid" borderColor="border.subtle">
            {/* Desktop Navigation - Side by Side */}
            <HStack
              display={{ base: "none", md: "flex" }}
              justify="space-between"
              gap={4}
            >
              {/* Previous Article */}
              {prevArticle ? (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => onArticleChange?.(prevArticle.id)}
                  flex={1}
                  maxW="48%"
                  h="auto"
                  py={4}
                  px={6}
                  borderColor="border.subtle"
                  _hover={{ bg: "bg.subtle", borderColor: "teal.500" }}
                  transition="all 0.2s"
                  justifyContent="flex-start"
                  textAlign="left"
                >
                  <Icon mr={2}><ChevronLeft size={20} /></Icon>
                  <VStack align="start" gap={1} flex={1}>
                    <Text fontSize="xs" color="gray.500" className="coconat-regular-text">
                      Previous
                    </Text>
                    <Text
                      fontSize="sm"
                      color="white"
                      className="coconat-demi"
                      lineClamp={2}
                    >
                      {prevArticle.title}
                    </Text>
                  </VStack>
                </Button>
              ) : (
                <Box flex={1} />
              )}

              {/* Next Article */}
              {nextArticle && (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => onArticleChange?.(nextArticle.id)}
                  flex={1}
                  maxW="48%"
                  h="auto"
                  py={4}
                  px={6}
                  borderColor="border.subtle"
                  _hover={{ bg: "bg.subtle", borderColor: "teal.500" }}
                  transition="all 0.2s"
                  justifyContent="flex-end"
                  textAlign="right"
                >
                  <VStack align="end" gap={1} flex={1}>
                    <Text fontSize="xs" color="gray.500" className="coconat-regular-text">
                      Next
                    </Text>
                    <Text
                      fontSize="sm"
                      color="white"
                      className="coconat-demi"
                      lineClamp={2}
                    >
                      {nextArticle.title}
                    </Text>
                  </VStack>
                  <Icon ml={2}><ChevronRight size={20} /></Icon>
                </Button>
              )}
            </HStack>

            {/* Mobile Navigation - Stacked */}
            <VStack
              display={{ base: "flex", md: "none" }}
              align="stretch"
              gap={3}
            >
              {/* Previous Article */}
              {prevArticle && (
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => onArticleChange?.(prevArticle.id)}
                  w="100%"
                  h="auto"
                  py={3}
                  px={4}
                  borderColor="border.subtle"
                  _hover={{ bg: "bg.subtle", borderColor: "teal.500" }}
                  transition="all 0.2s"
                  justifyContent="flex-start"
                  textAlign="left"
                >
                  <Icon mr={2}><ChevronLeft size={16} /></Icon>
                  <VStack align="start" gap={0.5} flex={1}>
                    <Text fontSize="2xs" color="gray.500" className="coconat-regular-text">
                      Previous
                    </Text>
                    <Text
                      fontSize="xs"
                      color="white"
                      className="coconat-demi"
                      lineClamp={1}
                    >
                      {prevArticle.title}
                    </Text>
                  </VStack>
                </Button>
              )}

              {/* Next Article */}
              {nextArticle && (
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => onArticleChange?.(nextArticle.id)}
                  w="100%"
                  h="auto"
                  py={3}
                  px={4}
                  borderColor="border.subtle"
                  _hover={{ bg: "bg.subtle", borderColor: "teal.500" }}
                  transition="all 0.2s"
                  justifyContent="flex-end"
                  textAlign="right"
                >
                  <VStack align="end" gap={0.5} flex={1}>
                    <Text fontSize="2xs" color="gray.500" className="coconat-regular-text">
                      Next
                    </Text>
                    <Text
                      fontSize="xs"
                      color="white"
                      className="coconat-demi"
                      lineClamp={1}
                    >
                      {nextArticle.title}
                    </Text>
                  </VStack>
                  <Icon ml={2}><ChevronRight size={16} /></Icon>
                </Button>
              )}
            </VStack>
          </Box>
        )}
      </VStack>
    </Box>
  );
};
