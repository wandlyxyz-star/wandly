"use client";

/**
 * Mobile TOC Button (Floating Action Button)
 * Shows table of contents in a modal on mobile
 */

import { Box, VStack, Text, IconButton, Icon } from "@chakra-ui/react";
import { List, X } from "lucide-react";
import { useState } from "react";

interface TOCItem {
  id: string;
  text: string;
  level: number;
}

interface MobileTOCButtonProps {
  content: string;
}

export const MobileTOCButton = ({ content }: MobileTOCButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tocItems, setTocItems] = useState<TOCItem[]>([]);

  // Parse content for headings (same logic as TableOfContents)
  const parseContent = () => {
    const headingRegex = /^(#{1,3})\s+(.+)$/gm;
    const items: TOCItem[] = [];
    let match;

    while ((match = headingRegex.exec(content)) !== null) {
      const level = match[1].length;
      const text = match[2].trim();
      const id = text.toLowerCase().replace(/[^\w]+/g, '-');

      items.push({ id, text, level });
    }

    setTocItems(items);
  };

  const handleOpen = () => {
    parseContent();
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  if (tocItems.length === 0 && !isOpen) {
    return null;
  }

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <IconButton
          position="fixed"
          bottom="90px"
          right="20px"
          size="lg"
          bg="teal.500"
          color="white"
          borderRadius="full"
          onClick={handleOpen}
          _hover={{ bg: "teal.600" }}
          _active={{ bg: "teal.700" }}
          boxShadow="0 4px 12px rgba(0, 0, 0, 0.3)"
          zIndex={1500}
        >
          <List size={24} />
        </IconButton>
      )}

      {/* Modal Overlay */}
      {isOpen && (
        <Box
          position="fixed"
          top={0}
          left={0}
          right={0}
          bottom={0}
          bg="rgba(0, 0, 0, 0.7)"
          zIndex={2500}
          onClick={handleClose}
        >
          {/* Modal Content */}
          <Box
            position="absolute"
            top="50%"
            left="50%"
            transform="translate(-50%, -50%)"
            bg="gray.950/30"
            backdropFilter="blur(20px)"
            borderRadius="20px"
            border="none"
            maxW="90vw"
            maxH="70vh"
            overflowY="auto"
            p={4}
            onClick={(e) => e.stopPropagation()}
            className="custom-scrollbar"
            _before={{
              content: '""',
              position: "absolute",
              inset: 0,
              borderRadius: "20px",
              padding: "1px",
              background: "linear-gradient(90deg, rgba(255, 255, 255, 0.024) 0%, rgba(255, 255, 255, 0.08) 100%)",
              WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
              pointerEvents: "none",
            }}
          >
            {/* Header */}
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={4}
              pb={3}
              borderBottom="1px solid"
              borderColor="whiteAlpha.100"
            >
              <Text
                fontSize="lg"
                fontWeight="700"
                color="white"
                className="coconat-bold"
              >
                Table of Contents
              </Text>
              <IconButton
                size="sm"
                variant="ghost"
                color="gray.400"
                onClick={handleClose}
                _hover={{ bg: "gray.800", color: "white" }}
              >
                <X size={20} />
              </IconButton>
            </Box>

            {/* TOC Items */}
            <VStack align="stretch" gap={1}>
              {tocItems.map((item, index) => (
                <Box
                  key={index}
                  pl={item.level === 1 ? 0 : item.level === 2 ? 4 : 8}
                  py={2}
                  cursor="default"
                >
                  <Text
                    fontSize={item.level === 1 ? "md" : "sm"}
                    color={item.level === 1 ? "white" : "gray.400"}
                    className="coconat-regular-text"
                    fontWeight={item.level === 1 ? "600" : "normal"}
                  >
                    {item.text}
                  </Text>
                </Box>
              ))}
            </VStack>
          </Box>
        </Box>
      )}
    </>
  );
};
