"use client";

/**
 * Blog Navigation Sidebar (GitBook style)
 * Left sidebar with article navigation
 */

import { Box, VStack, Text, HStack, Icon } from "@chakra-ui/react";
import { ChevronRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import { BlogNavSection } from "../types";
import { useSidebar } from "@/contexts/SidebarContext";

interface BlogNavSidebarProps {
  sections: BlogNavSection[];
  currentArticleId?: string;
  onArticleSelect: (articleId: string) => void;
}

export const BlogNavSidebar = ({
  sections,
  currentArticleId,
  onArticleSelect,
}: BlogNavSidebarProps) => {
  const { sidebarWidth } = useSidebar();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(sections.map(s => s.id))
  );

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  return (
    <Box
      width="280px"
      height="calc(100vh - 64px)"
      position="fixed"
      left={`${sidebarWidth}px`}
      top="64px"
      borderRight="1px solid"
      borderColor="border.subtle"
      overflowY="auto"
      py={6}
      px={4}
      transition="left 0.3s ease"
      bg="black"
      css={{
        "&::-webkit-scrollbar": {
          width: "6px",
        },
        "&::-webkit-scrollbar-track": {
          background: "transparent",
        },
        "&::-webkit-scrollbar-thumb": {
          background: "#2D3748",
          borderRadius: "3px",
        },
      }}
    >
      <VStack align="stretch" gap={6}>
        {sections.map(section => {
          const isExpanded = expandedSections.has(section.id);

          return (
            <Box key={section.id}>
              {/* Section Header */}
              <HStack
                p={2}
                cursor="pointer"
                onClick={() => toggleSection(section.id)}
                _hover={{ bg: "gray.900" }}
                borderRadius="6px"
                mb={2}
              >
                <Icon color="gray.500" size="sm">
                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </Icon>
                <Text
                  fontSize="xs"
                  fontWeight="600"
                  color="gray.500"
                  textTransform="uppercase"
                  letterSpacing="wider"
                  className="coconat-demi"
                >
                  {section.title}
                </Text>
              </HStack>

              {/* Articles List */}
              {isExpanded && (
                <VStack align="stretch" gap={0.5} ml={6}>
                  {section.articles.map(article => {
                    const isActive = article.id === currentArticleId;

                    return (
                      <Box
                        key={article.id}
                        p={2}
                        pl={3}
                        cursor="pointer"
                        onClick={() => onArticleSelect(article.id)}
                        bg={isActive ? "teal.500/10" : "transparent"}
                        borderLeft="2px solid"
                        borderColor={isActive ? "teal.500" : "transparent"}
                        _hover={{
                          bg: isActive ? "teal.500/10" : "gray.900",
                          borderColor: isActive ? "teal.500" : "gray.700",
                        }}
                        transition="all 0.2s"
                        borderRadius="4px"
                      >
                        <Text
                          fontSize="sm"
                          color={isActive ? "teal.400" : "gray.300"}
                          className="coconat-regular-text"
                          fontWeight={isActive ? "500" : "normal"}
                        >
                          {article.title}
                        </Text>
                      </Box>
                    );
                  })}
                </VStack>
              )}
            </Box>
          );
        })}
      </VStack>
    </Box>
  );
};
