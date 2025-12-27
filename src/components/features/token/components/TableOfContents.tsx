"use client";

/**
 * Table of Contents (Blog Navigation Sidebar)
 * Right sidebar showing blog structure navigation
 */

import { Box, VStack, Text, HStack, Icon } from "@chakra-ui/react";
import { ChevronRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import { BlogNavSection } from "../types";

interface TableOfContentsProps {
  sections: BlogNavSection[];
  currentArticleId?: string;
  onArticleSelect: (articleId: string) => void;
}

export const TableOfContents = ({
  sections,
  currentArticleId,
  onArticleSelect,
}: TableOfContentsProps) => {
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
      height="calc(100vh - 100px)"
      position="fixed"
      right="20px"
      top="80px"
      overflowY="scroll"
      py={6}
      px={4}
      bg="gray.950/30"
      borderRadius="20px"
      className="custom-scrollbar"
      _before={{
        content: '""',
        position: "absolute",
        inset: 0,
        borderRadius: "20px",
        padding: "1px",
        background: "linear-gradient(90deg, rgba(255, 255, 255, 0.024) 0%, rgba(255, 255, 255, 0.08) 100%)",
        backgroundAttachment: "fixed",
        WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
        WebkitMaskComposite: "xor",
        maskComposite: "exclude",
        pointerEvents: "none",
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
