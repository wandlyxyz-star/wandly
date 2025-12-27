import React from "react";
import {
  Box,
  Text,
  VStack,
  HStack,
  IconButton,
  Badge,
  Button,
  Flex,
  Image,
} from "@chakra-ui/react";
import {
  DollarSign,
  Filter,
  X,
  Clock,
} from "lucide-react";
import { getCategoryName, getCategoryKey } from "@/utils/categoryUtils";

interface SortOption {
  key: string;
  label: string;
  icon: typeof DollarSign;
}

interface MobileFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategories: string[];
  selectedPlatforms: string[];
  sortColumn: string | null;
  sortDirection: "asc" | "desc";
  availableCategories: string[];
  availablePlatforms: string[];
  onCategoryToggle: (category: string) => void;
  onPlatformToggle: (platform: string) => void;
  onSort: (column: string) => void;
  onResetFilters: () => void;
  getCategoryColor: (category: string) => string;
}

const getPlatformLogo = (platform: string) => {
  const platformLower = platform.toLowerCase();
  switch (platformLower) {
    case 'polymarket':
      return {
        src: '/icons/platforms/polymarket_txt_logo.svg',
        alt: 'Polymarket',
        height: '16px'
      };
    case 'kalshi':
      return {
        src: '/icons/platforms/kalshi_txt_logo.svg',
        alt: 'Kalshi',
        height: '13px'
      };
    case 'myriad':
      return {
        src: '/icons/platforms/myriad_txt_logo.svg',
        alt: 'Myriad',
        height: '16px'
      };
    case 'opinion':
      return {
        src: '/icons/platforms/opinion_txt_logo.svg',
        alt: 'Opinion',
        height: '16px'
      };
    default:
      return null;
  }
};

export const MobileFilterModal = ({
  isOpen,
  onClose,
  selectedCategories,
  selectedPlatforms,
  sortColumn,
  sortDirection,
  availableCategories,
  availablePlatforms,
  onCategoryToggle,
  onPlatformToggle,
  onSort,
  onResetFilters,
  getCategoryColor,
}: MobileFilterModalProps) => {
  const totalActiveFilters = selectedCategories.length + selectedPlatforms.length + (sortColumn !== null ? 1 : 0);

  const sortOptions: SortOption[] = [
    { key: "total_volume_24h", label: "Volume 24h", icon: DollarSign },
    { key: "end_date", label: "End Date", icon: Clock },
  ];

  if (!isOpen) return null;

  return (
        <Box
          position="fixed"
          top={0}
          left={0}
          right={0}
          bottom={0}
          bg="rgba(0, 0, 0, 0.8)"
          backdropFilter="blur(4px)"
          zIndex={1500}
          display={{ base: "flex", lg: "none" }}
          alignItems="flex-end"
          justifyContent="center"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
        >
          <Box
            bg="gray.950/50"
            backdropFilter="blur(20px)"
            border="none"
            borderRadius="20px 20px 0 0"
            w="calc(100vw - 32px)"
            maxH="90vh"
            overflow="hidden"
            boxShadow="xl"
            position="relative"
            display="flex"
            flexDirection="column"
            mx={4}
            _before={{
              content: '""',
              position: "absolute",
              inset: 0,
              borderRadius: "20px 20px 0 0",
              padding: "1px",
              background: "linear-gradient(90deg, rgba(255, 255, 255, 0.024) 0%, rgba(255, 255, 255, 0.08) 100%)",
              WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
              pointerEvents: "none",
            }}
          >
            {/* Header */}
            <HStack
              justify="space-between"
              align="center"
              p={6}
              borderBottom="1px solid"
              borderColor="border.subtle"
            >
              <HStack gap={3}>
                <Filter size={20} />
                <Text fontSize="lg" fontWeight="600">
                  Sort & Filter
                </Text>
                {totalActiveFilters > 0 && (
                  <Badge colorScheme="teal" borderRadius="full">
                    {totalActiveFilters} active
                  </Badge>
                )}
              </HStack>
              <IconButton
                variant="ghost"
                size="sm"
                onClick={onClose}
              >
                <X size={20} />
              </IconButton>
            </HStack>

            {/* Scrollable Content */}
            <Box
              flex={1}
              overflowY="auto"
              overflowX="hidden"
              p={4}
              pb={6}
              css={{
                '&::-webkit-scrollbar': {
                  width: '8px',
                },
                '&::-webkit-scrollbar-track': {
                  background: 'transparent',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '4px',
                },
                '&::-webkit-scrollbar-thumb:hover': {
                  background: 'rgba(255, 255, 255, 0.3)',
                },
              }}
            >
              <VStack align="stretch" gap={3}>
                {/* Sort Section */}
                <VStack align="stretch" gap={3}>
                  <Text fontSize="md" fontWeight="600" color="gray.500">
                    Sort By
                  </Text>
                  <VStack align="stretch" gap={2}>
                    {sortOptions.map((option) => (
                      <Button
                        key={option.key}
                        variant="ghost"
                        bg={sortColumn === option.key ? "teal" : "transparent"}
                        border="2px solid"
                        borderColor={sortColumn === option.key ? "teal" : "border.subtle"}
                        color={sortColumn === option.key ? "gray.950" : "gray.300"}
                        _hover={{
                          borderColor: sortColumn === option.key ? "teal.600" : "teal.400",
                          bg: sortColumn === option.key ? "teal.600" : "teal.50"
                        }}
                        justifyContent="center"
                        size="md"
                        p={3}
                        borderRadius="full"
                        onClick={() => onSort(option.key)}
                      >
                        <HStack justify="center" w="full" gap={3}>
                          <Text>{option.label}</Text>
                          {sortColumn === option.key && (
                            <Text fontSize="xs" opacity={0.8}>
                              {sortDirection === "desc" ? "↓" : "↑"}
                            </Text>
                          )}
                        </HStack>
                      </Button>
                    ))}
                  </VStack>
                </VStack>

                {/* Platforms Section */}
                <VStack align="stretch" gap={3}>
                  <Text fontSize="md" fontWeight="600" color="gray.500">
                    Platforms
                  </Text>
                  <Box>
                    <Flex flexWrap="wrap" gap={3}>
                      {availablePlatforms.map((platform) => {
                        const logo = getPlatformLogo(platform);
                        const isSelected = selectedPlatforms.includes(platform);
                        return (
                          <Box
                            key={platform}
                            as="button"
                            onClick={() => onPlatformToggle(platform)}
                            bg={isSelected ? "teal" : "transparent"}
                            border="2px solid"
                            borderColor={isSelected ? "teal" : "border.subtle"}
                            borderRadius="12px"
                            py={5}
                            px={3}
                            cursor="pointer"
                            transition="all 0.2s"
                            _hover={{
                              borderColor: isSelected ? "teal.600" : "teal.400",
                              bg: isSelected ? "teal.600" : "teal.50",
                              transform: "scale(1.02)"
                            }}
                            _active={{
                              transform: "scale(0.98)"
                            }}
                            flex="1 1 calc(33.333% - 8px)"
                            minW="90px"
                            display="flex"
                            flexDirection="column"
                            alignItems="center"
                            justifyContent="center"
                            gap={2}
                            height="70px"
                          >
                            {logo && (
                              <Image
                                src={logo.src}
                                alt={logo.alt}
                                height={logo.height}
                                objectFit="contain"
                                filter={isSelected ? "brightness(0) invert(1)" : "none"}
                                transition="filter 0.2s"
                              />
                            )}
                          </Box>
                        );
                      })}
                    </Flex>
                  </Box>
                </VStack>

                {/* Categories Section */}
                <VStack align="stretch" gap={3}>
                  <Text fontSize="md" fontWeight="600" color="gray.500">
                    Categories
                  </Text>
                  <Box
                    bg="bg.subtle"
                    borderRadius="12px"
                    p={3}
                    border="1px solid"
                    borderColor="border.subtle"
                  >
                    <Flex wrap="wrap" gap={2}>
                      {availableCategories.map((category, index) => {
                        const categoryName = getCategoryName(category);
                        const normalizedSelectedCategories = selectedCategories.map(cat => cat.trim());
                        const isSelected = normalizedSelectedCategories.includes(categoryName);
                        return (
                          <Badge
                            key={getCategoryKey(category, index)}
                            size="md"
                            variant="subtle"
                            bg={isSelected ? `${getCategoryColor(categoryName)}.300` : `${getCategoryColor(categoryName)}.300/15`}
                            color={isSelected ? "white" : `${getCategoryColor(categoryName)}.300`}
                            border={isSelected ? "none" : `1px solid ${getCategoryColor(categoryName)}.300/30`}
                            cursor="pointer"
                            onClick={() => onCategoryToggle(categoryName.trim())}
                            _hover={{
                              transform: "scale(1.05)",
                              transition: "transform 0.2s",
                              bg: isSelected ? `${getCategoryColor(categoryName)}.400` : `${getCategoryColor(categoryName)}.300/25`
                            }}
                            px={3}
                            py={1}
                            borderRadius="full"
                            fontSize="sm"
                          >
                            {categoryName}
                          </Badge>
                        );
                      })}
                    </Flex>
                  </Box>
                </VStack>
              </VStack>
            </Box>

            {/* Fixed Actions at Bottom */}
            <Box
              position="sticky"
              bottom={0}
              left={0}
              right={0}
              bg="gray.950/80"
              backdropFilter="blur(10px)"
              borderTop="1px solid"
              borderColor="whiteAlpha.100"
              p={4}
            >
              <HStack gap={3}>
                <Button
                  colorScheme="red"
                  variant="outline"
                  onClick={onResetFilters}
                  disabled={totalActiveFilters === 0}
                  size="sm"
                  flex={1}
                  borderRadius="full"
                >
                  Reset All
                </Button>
                <Button bg="teal" color="gray.950" onClick={onClose} size="sm" flex={1} borderRadius="full" _hover={{ bg: "teal.600" }}>
                  Apply
                </Button>
              </HStack>
            </Box>
          </Box>
        </Box>
  );
};