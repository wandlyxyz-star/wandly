"use client";

/**
 * Mobile Article Selector (Bottom Sheet)
 * Replaces sidebar navigation on mobile with a slide-up panel
 */

import { Box, VStack, Text, HStack, Icon } from "@chakra-ui/react";
import { ChevronRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import { BlogNavSection } from "../types";

interface MobileArticleSelectorProps {
  sections: BlogNavSection[];
  currentArticleId?: string;
  onArticleSelect: (articleId: string) => void;
  onClose: () => void;
}

export const MobileArticleSelector = ({
  sections,
  currentArticleId,
  onArticleSelect,
  onClose,
}: MobileArticleSelectorProps) => {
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

  const handleArticleSelect = (articleId: string) => {
    onArticleSelect(articleId);
    onClose();
  };

  return (
    <Box
      position="fixed"
      bottom={0}
      left={0}
      right={0}
      bg="bg.canvas/80"
      backdropFilter="blur(12px)"
      borderTopRadius="16px"
      borderTop="2px solid"
      borderColor="border.subtle"
      maxH="70vh"
      overflowY="auto"
      zIndex={2000}
      px={4}
      pb={24}
      pt={4}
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
      {/* Handle bar */}
      <Box
        width="40px"
        height="4px"
        bg="gray.600"
        borderRadius="full"
        mx="auto"
        mb={4}
      />

      <Text
        fontSize="lg"
        fontWeight="600"
        color="white"
        className="coconat-demi"
        mb={4}
        textAlign="left"
      >
        Articles
      </Text>

      <VStack align="stretch" gap={4}>
        {sections.map(section => {
          const isExpanded = expandedSections.has(section.id);

          return (
            <Box key={section.id}>
              {/* Section Header */}
              <HStack
                p={2}
                cursor="pointer"
                onClick={() => toggleSection(section.id)}
                _active={{ bg: "gray.800" }}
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
                        p={3}
                        pl={3}
                        cursor="pointer"
                        onClick={() => handleArticleSelect(article.id)}
                        bg={isActive ? "teal.500/10" : "transparent"}
                        borderLeft="2px solid"
                        borderColor={isActive ? "teal.500" : "transparent"}
                        _active={{
                          bg: isActive ? "teal.500/10" : "gray.800",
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
