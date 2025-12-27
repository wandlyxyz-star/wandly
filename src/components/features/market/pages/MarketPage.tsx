"use client";

import { useState, useEffect, Suspense, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { useQueryClient } from "@tanstack/react-query";
import {
  Box,
  VStack,
  Text,
  Grid,
  HStack,
  Input,
  Stack,
  IconButton,
  Wrap,
  WrapItem,
  Badge,
  Button,
  Skeleton,
  SkeletonCircle,
  useBreakpointValue,
} from "@chakra-ui/react";
import { Home, Search, ChevronLeft, ChevronRight, Filter, ChevronUp, ChevronDown } from "lucide-react";

// Components
import { Breadcrumb } from "@/components/layout/Breadcrumb";

const SummaryStats = dynamic(() => import("../components/SummaryStats").then(mod => ({ default: mod.SummaryStats })));
const MarketTable = dynamic(() => import("@/components/features/market/components/MarketTable").then(mod => ({ default: mod.MarketTable })));
const ErrorDisplay = dynamic(() => import("../../../common/ErrorDisplay").then(mod => ({ default: mod.ErrorDisplay })));
const EventDetailsModal = dynamic(() => import("../components/EventDetailsModal").then(mod => ({ default: mod.EventDetailsModal })));
const MobileFilterModal = dynamic(() => import("../components/MobileFilterModal").then(mod => ({ default: mod.MobileFilterModal })));

// Hooks
import { useOptimizedMarketData } from "../hooks/useOptimizedMarketData";
import { useMarketTable } from "../hooks/useMarketTable";
import { useCategories } from "../hooks/useCategories";
import { useNavigation } from "@/hooks/useNavigation";

// API Config
import { API_CONFIG } from "@/lib/api";

// Utils
import { getCategoryColor } from "@/utils/colors";
import { getCategoryName, getCategoryKey } from "@/utils/categoryUtils";

// Types
import type { MarketEvent } from "../types";

// Reusable Summary Stats Skeleton Component
const SummaryStatsSkeleton = () => (
  <Grid templateColumns={{ base: "1fr", lg: "repeat(3, 1fr)" }} gap={{ base: 4, md: 6 }}>
    {[1, 2, 3].map((i) => (
      <Box
        key={i}
        bg="bg.canvas"
        border="1px solid"
        borderColor="rgba(255, 255, 255, 0.12)"
        borderRadius="12px"
        p={{ base: 4, md: 6 }}
        h="213px"
      >
        <HStack gap={3} mb={4}>
          <SkeletonCircle size="10" />
          <VStack align="start" gap={1} flex={1}>
            <Skeleton height="4" width="60%" />
            <Skeleton height="6" width="40%" />
          </VStack>
        </HStack>
        <VStack gap={2} align="stretch">
          <Skeleton height="3" width="30%" />
          {[1, 2].map((j) => (
            <HStack key={j} justify="space-between" align="center">
              <Skeleton height="4" width="80px" />
              <Skeleton height="4" width="20px" />
              <Skeleton height="4" width="40px" />
            </HStack>
          ))}
        </VStack>
      </Box>
    ))}
  </Grid>
);

// Component that uses searchParams
const MarketPageContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setActive } = useNavigation();
  const queryClient = useQueryClient();
  const [selectedEvent, setSelectedEvent] = useState<MarketEvent | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isDesktopFiltersOpen, setIsDesktopFiltersOpen] = useState(false);
  const breadcrumbItems = [{ label: "Home", icon: Home }, { label: "Market" }];

  // Set active navigation item - Run only once on mount
  useEffect(() => {
    setActive("market");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty array - run only once, don't include setActive to avoid loop

  // Responsive check - must be defined before hooks that use it
  const isMobile = useBreakpointValue({ base: true, lg: false }) ?? true;

  // State for filters and sorting - managed here and passed to both hooks
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [sortColumn, setSortColumn] = useState<string | null>("total_volume_24h");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [isFilterLoading, setIsFilterLoading] = useState(false);

  // Debounce search term to avoid excessive API calls
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);

  // Force initial loading on hydration to prevent mismatch
  const [mounted, setMounted] = useState(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Map sortColumn values for API
  const mapSortColumn = (column: string | null): string | undefined => {
    if (!column) return undefined;

    switch (column) {
      case "volume24h":
        return "total_volume_24h";
      case "total_volume_24h":
        return "total_volume_24h";
      case "liquidity":
        return "total_liquidity";
      case "volume":
        return "total_volume_24h";
      case "platform":
        return "platform";
      case "category":
        return "category";
      case "end_date":
        return "end_date";
      case "title":
        return "title";
      default:
        return "total_volume_24h";
    }
  };

  // Use custom hooks
  // Get pagination state first (needed before calling useOptimizedMarketData)
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const {
    allEvents,
    expandedEvents,
    eventMarkets,
    loading,
    initialLoad,
    error,
    retryCount,
    totalEvents,
    handleRetry,
    loadMoreData,
    toggleEventExpansion: rawToggleEventExpansion,
    refetch,
    freshnessMetadata,
  } = useOptimizedMarketData({
    searchTerm: debouncedSearchTerm,
    selectedCategories,
    selectedPlatforms,
    sortColumn: mapSortColumn(sortColumn),
    sortDirection,
    currentPage,
    itemsPerPage,
    enableInfiniteScroll: false,
  });

  // Memoize toggle function at page level to prevent duplicates
  const lastToggleRef = useRef<{eventId: string, time: number} | null>(null);
  const toggleEventExpansion = useCallback((eventId: string) => {
    const now = Date.now();

    // Prevent duplicate calls within 200ms for same event
    if (lastToggleRef.current?.eventId === eventId && now - lastToggleRef.current.time < 200) {
      return;
    }

    lastToggleRef.current = { eventId, time: now };
    rawToggleEventExpansion(eventId);
  }, [rawToggleEventExpansion]);

  // Load all categories separately
  const { categories: allCategories } = useCategories();

  // Static platforms - we know these are the only four platforms
  const availablePlatforms = ['Kalshi', 'Polymarket', 'Myriad', 'Opinion'];

  // Use API categories instead of extracting from limited event data
  // This ensures all available categories are shown, not just those in current page
  const availableCategories = allCategories || [];

  const {
    currentPage: _unused1,
    setCurrentPage: _unused2,
    itemsPerPage: _unused3,
    setItemsPerPage: _unused4,
    paginatedMarkets,
    sortedMarkets,
    totalPages,
    startIndex,
    mobileMarkets,
    hasMoreMobileItems,
    loadMoreMobileItems,
    isMobileLoading,
  } = useMarketTable(allEvents, totalEvents, currentPage, itemsPerPage);

  // Track when data has been loaded at least once (to prevent showing full skeleton on filters)
  useEffect(() => {
    if (!loading && allEvents.length > 0 && !hasLoadedOnce) {
      setHasLoadedOnce(true);
    }
  }, [loading, allEvents, hasLoadedOnce]);

  // Sync filter loading with actual data loading
  // Show loading indicator only when data is actually being fetched
  useEffect(() => {
    setIsFilterLoading(loading && !initialLoad);
  }, [loading, initialLoad]);

  // Custom handlers for filters and sorting
  const handleSort = (column: string) => {
    if (sortColumn === column) {
      // Cycle through: desc → asc → null → desc
      if (sortDirection === "desc") {
        setSortDirection("asc");
      } else if (sortDirection === "asc") {
        setSortColumn(null); // No sorting
      }
    } else if (sortColumn === null) {
      // If no sorting is active, start with desc
      setSortColumn(column);
      setSortDirection("desc");
    } else {
      // Different column, start with desc
      setSortColumn(column);
      setSortDirection("desc");
    }
  };

  const handleCategoryToggle = (category: string) => {
    const normalizedCategory = category.trim();
    setSelectedCategories(prev => {
      const normalizedPrev = prev.map(cat => cat.trim());
      const isCurrentlySelected = normalizedPrev.includes(normalizedCategory);

      if (isCurrentlySelected) {
        return prev.filter(c => c.trim() !== normalizedCategory);
      } else {
        return [...prev, normalizedCategory];
      }
    });
    setCurrentPage(1); // Reset to first page when filter changes
  };

  const handlePlatformToggle = (platform: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
    setCurrentPage(1); // Reset to first page when filter changes
  };

  const resetAllFilters = () => {
    setSelectedCategories([]);
    setSelectedPlatforms([]);
    setSortColumn(null);
    setSearchTerm("");
    setCurrentPage(1);
  };

  // Handle search - reset page when search changes
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const [pageInputValue, setPageInputValue] = useState(currentPage.toString());

  // Handle URL-based modal state
  useEffect(() => {
    const eventSlug = searchParams.get('event');
    if (eventSlug && allEvents.length > 0) {
      const event = allEvents.find(event => event.url.split('/').pop() === eventSlug);
      if (event) {
        setSelectedEvent(event);
        setIsModalOpen(true);
      }
    } else {
      setIsModalOpen(false);
      setSelectedEvent(null);
    }
  }, [searchParams, allEvents]);

  // Sync input value with currentPage when it changes externally
  useEffect(() => {
    setPageInputValue(currentPage.toString());
  }, [currentPage]);


  // Handle modal close
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEvent(null);
    // Remove event from URL
    const params = new URLSearchParams(searchParams.toString());
    params.delete('event');
    const newUrl = params.toString() ? `/market?${params.toString()}` : '/market';
    router.push(newUrl, { scroll: false });
  };



  // Show full page skeleton only on the very first load, never again
  const isInitialLoading = !mounted || (!hasLoadedOnce && loading && initialLoad);

  // Error state
  if (error && allEvents.length === 0) {
    return (
      <ErrorDisplay
        title="Market Dashboard"
        subtitle="Live prediction markets data and analytics"
        errorMessage={error}
        apiEndpoint={`${API_CONFIG.BASE_URL}/events`}
        retryCount={retryCount}
        maxRetries={API_CONFIG.LIMITS.MAX_RETRIES}
        onRetry={handleRetry}
        isLoading={loading}
      />
    );
  }

  // Main render
  return (
    <Box px={{ base: 4, lg: 6 }} pt={{ base: 4, lg: 8 }} pb={{ base: 0, lg: 8 }}>
      <VStack align="stretch" gap={{ base: 6, md: 8 }}>
        {/* Header */}
        <Box>
          <Breadcrumb items={breadcrumbItems} />
          <Text
            fontSize="28px"
            letterSpacing="-0.02em"
            color="gray.300"
            className="coconat-demi"
          >
            Market Dashboard
          </Text>
          <HStack justify="space-between" mt={2} flexWrap="wrap" align="center" w="full">
            <Text
              color="gray.600"
              fontSize="16px"
              className="coconat-regular-text"
            >
              Live prediction markets data and analytics
            </Text>
            {freshnessMetadata && (
              <HStack gap={3}>
                <HStack gap={2}>
                  <Box
                    w="8px"
                    h="8px"
                    borderRadius="full"
                    bg={
                      freshnessMetadata.data_age_minutes === null || freshnessMetadata.data_age_minutes === undefined
                        ? "gray.600"
                        : freshnessMetadata.data_age_minutes < 30
                        ? "green.500"
                        : freshnessMetadata.data_age_minutes < 60
                        ? "orange.500"
                        : "#D34A5C"
                    }
                  />
                  <Text fontSize="xs" color="gray.400" className="coconat-regular-text">
                    Updated {freshnessMetadata.data_age_minutes != null ? (freshnessMetadata.data_age_minutes < 1 ? "< 1 min" : `${Math.floor(freshnessMetadata.data_age_minutes)} min`) : "N/A"} ago
                  </Text>
                </HStack>
                <Text fontSize="xs" color="gray.700">•</Text>
                <Text fontSize="xs" color="gray.400" className="coconat-regular-text">
                  Next refresh: {freshnessMetadata.next_refresh_minutes != null ? (freshnessMetadata.next_refresh_minutes < 1 ? "< 1 min" : `${Math.floor(freshnessMetadata.next_refresh_minutes)} min`) : "N/A"}
                </Text>
              </HStack>
            )}
          </HStack>
        </Box>

        {/* Summary Statistics */}
        {isInitialLoading ? <SummaryStatsSkeleton /> : <SummaryStats />}

        {/* Main Data Table */}
        <Box
          bg="gray.950/30"
          borderRadius="20px"
          position="relative"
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
          {isInitialLoading ? (
            // Show full skeleton only on initial load
            <Box p={{ base: 4, md: 6 }}>
              <VStack align="stretch" gap={4}>
                {/* Header skeleton */}
                <HStack justify="space-between" align="flex-start">
                  <Skeleton height="7" width="200px" />
                  <HStack gap={3} display={{ base: "none", md: "flex" }}>
                    <Skeleton height="8" width="200px" borderRadius="md" />
                    <Skeleton height="8" width="80px" borderRadius="md" />
                  </HStack>
                </HStack>

                {/* Mobile search skeleton */}
                <HStack
                  justify="space-between"
                  align="center"
                  gap={3}
                  display={{ base: "flex", md: "none" }}
                >
                  <Skeleton height="8" flex={1} borderRadius="md" />
                  <Skeleton height="8" width="60px" borderRadius="md" />
                </HStack>

                {/* Table skeleton */}
                <MarketTable
                  events={[]}
                  expandedEvents={new Set()}
                  eventMarkets={{}}
                  onSort={() => {}}
                  sortColumn={null}
                  sortDirection="desc"
                  getCategoryColor={getCategoryColor}
                  onToggleEvent={() => {}}
                  loading={true}
                />
              </VStack>
            </Box>
          ) : (
            <VStack align="stretch" gap={0}>
              {/* Header and Controls Section */}
              <Box p={{ base: 4, md: 6 }} pb={{ base: 2, md: 0 }}>
                {/* Header - Title and Main Controls */}
                <Stack
                  direction={{ base: "column", lg: "row" }}
                  justify="space-between"
                  align={{ base: "stretch", lg: "flex-start" }}
                  gap={4}
                >
                  <Text as="h2" fontSize="24px" color="gray.300" className="coconat-demi">
                    All Events
                  </Text>

                  {/* Controls Section */}
                  <Stack
                    direction={{ base: "column", md: "row" }}
                    gap={{ base: 3, md: 4 }}
                    align={{ base: "stretch", md: "flex-end" }}
                    w={{ base: "full", lg: "auto" }}
                  >
                    {/* Search Bar and Filters - Hidden on mobile and tablet */}
                    <HStack gap={3} display={{ base: "none", lg: "flex" }}>
                      {isInitialLoading ? (
                        <>
                          <Skeleton
                            height="8"
                            width="200px"
                            borderRadius="md"
                          />
                          <Skeleton height="8" width="80px" borderRadius="md" />
                        </>
                      ) : (
                        <>
                          <Box position="relative">
                            <Input
                              placeholder="Search events..."
                              value={searchTerm}
                              onChange={(e) =>
                                handleSearchChange(e.target.value)
                              }
                              bg="gray.950"
                              border="2px solid"
                              borderColor="bg.subtle"
                              borderRadius="full"
                              w="200px"
                              size="sm"
                              pl="2.5rem"
                            />
                            <Box
                              position="absolute"
                              left="0.75rem"
                              top="50%"
                              transform="translateY(-50%)"
                              pointerEvents="none"
                            >
                              <Search
                                size={16}
                                style={{ color: "var(--colors-gray-800)" }}
                              />
                            </Box>
                          </Box>

                          {/* Desktop Filters Button */}
                          <Button
                            variant="solid"
                            size="sm"
                            onClick={() =>
                              setIsDesktopFiltersOpen(!isDesktopFiltersOpen)
                            }
                            borderRadius="full"
                            bg="teal.700"
                            color="white"
                            _hover={{ bg: "teal.800" }}
                            _active={{ bg: "teal.900" }}
                          >
                            <Filter size={16} />
                            Filters
                            {isDesktopFiltersOpen ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                            {(selectedCategories.length > 0 ||
                              selectedPlatforms.length > 0) && (
                              <Badge
                                ml={2}
                                colorScheme="teal"
                                borderRadius="full"
                                fontSize="xs"
                              >
                                {selectedCategories.length +
                                  selectedPlatforms.length}
                              </Badge>
                            )}
                          </Button>

                          {(selectedCategories.length > 0 ||
                            selectedPlatforms.length > 0) && (
                            <Button
                              variant="ghost"
                              size="sm"
                              colorScheme="red"
                              onClick={resetAllFilters}
                            >
                              Clear All
                            </Button>
                          )}
                        </>
                      )}
                    </HStack>
                  </Stack>
                </Stack>

                {/* Category Filters */}
                <Box mb={6}>
                  {isMobile ? (
                    // Mobile: Show search and filter button on same line
                    <HStack justify="space-between" align="center" gap={3}>
                      {isInitialLoading ? (
                        <>
                          <Skeleton height="8" flex={1} borderRadius="md" />
                          <Skeleton height="8" width="60px" borderRadius="md" />
                        </>
                      ) : (
                        <>
                          <Box flex={1} position="relative">
                            <Input
                              placeholder="Search events..."
                              value={searchTerm}
                              onChange={(e) =>
                                handleSearchChange(e.target.value)
                              }
                              bg="gray.950"
                              border="2px solid"
                              borderColor="bg.subtle"
                              borderRadius="full"
                              size="sm"
                              pl="2.5rem"
                            />
                            <Box
                              position="absolute"
                              left="0.75rem"
                              top="50%"
                              transform="translateY(-50%)"
                              pointerEvents="none"
                            >
                              <Search
                                size={16}
                                style={{ color: "var(--colors-gray-500)" }}
                              />
                            </Box>
                          </Box>
                          {/* Mobile Filter Button */}
                          <Button
                            variant="solid"
                            size="sm"
                            onClick={() => setIsMobileFilterOpen(true)}
                            borderRadius="lg"
                            bg="teal.700"
                            color="white"
                            _hover={{ bg: "teal.800" }}
                            _active={{ bg: "teal.900" }}
                            position="relative"
                          >
                            <Filter size={16} />
                            {(selectedCategories.length > 0 ||
                              selectedPlatforms.length > 0) && (
                              <Badge
                                position="absolute"
                                top="-1"
                                right="-1"
                                colorScheme="teal"
                                borderRadius="full"
                                fontSize="xs"
                                minW="18px"
                                h="18px"
                                display="flex"
                                alignItems="center"
                                justifyContent="center"
                              >
                                {selectedCategories.length +
                                  selectedPlatforms.length}
                              </Badge>
                            )}
                          </Button>
                          <MobileFilterModal
                            isOpen={isMobileFilterOpen}
                            onClose={() => setIsMobileFilterOpen(false)}
                            selectedCategories={selectedCategories}
                            selectedPlatforms={selectedPlatforms}
                            sortColumn={sortColumn}
                            sortDirection={sortDirection}
                            availableCategories={availableCategories}
                            availablePlatforms={availablePlatforms}
                            onCategoryToggle={handleCategoryToggle}
                            onPlatformToggle={handlePlatformToggle}
                            onSort={handleSort}
                            onResetFilters={resetAllFilters}
                            getCategoryColor={getCategoryColor}
                          />
                        </>
                      )}
                    </HStack>
                  ) : (
                    // Desktop: Collapsible filters content only
                    <>
                      {isDesktopFiltersOpen && (
                        <VStack
                          align="stretch"
                          gap={4}
                          mt={6}
                          p={4}
                          bg="gray.900"
                          borderRadius="20px"
                          border="1px solid"
                          borderColor="border.subtle"
                        >
                          {/* Categories Section */}
                          <Box>
                            <HStack
                              justify="space-between"
                              align="center"
                              mb={3}
                            >
                              <Text
                                fontSize="sm"
                                fontWeight="500"
                                color="gray.600"
                                className="coconat-regular-text"
                              >
                                Filter by Category ({selectedCategories.length}{" "}
                                selected)
                              </Text>
                              {selectedCategories.length > 0 && (
                                <Text
                                  fontSize="xs"
                                  color="colorPalette.500"
                                  cursor="pointer"
                                  onClick={() => {
                                    setSelectedCategories([]);
                                    setCurrentPage(1);
                                  }}
                                  _hover={{ color: "colorPalette.400" }}
                                  fontWeight="500"
                                >
                                  Clear Categories
                                </Text>
                              )}
                            </HStack>
                            <Wrap gap={2}>
                              {isInitialLoading
                                ? // Show skeleton chips during loading
                                  [70, 85, 95, 80, 90, 75, 88, 92].map(
                                    (width, i) => (
                                      <WrapItem key={i}>
                                        <Skeleton
                                          height="6"
                                          width={`${width}px`}
                                          borderRadius="full"
                                        />
                                      </WrapItem>
                                    )
                                  )
                                : availableCategories.map((category, index) => {
                                    const categoryName =
                                      getCategoryName(category);
                                    const color =
                                      getCategoryColor(categoryName);
                                    const normalizedSelectedCategories = selectedCategories.map(cat => cat.trim());
                                    const isSelected =
                                      normalizedSelectedCategories.includes(
                                        categoryName
                                      );
                                    return (
                                      <WrapItem
                                        key={getCategoryKey(category, index)}
                                      >
                                        <Box
                                          as="button"
                                          cursor="pointer"
                                          onClick={() => {
                                            handleCategoryToggle(
                                              categoryName.trim()
                                            );
                                          }}
                                          bg={
                                            isSelected
                                              ? `${color}.500`
                                              : `${color}.300/15`
                                          }
                                          color={
                                            isSelected
                                              ? "white"
                                              : `${color}.300`
                                          }
                                          borderWidth={isSelected ? "0" : "1px"}
                                          borderColor={
                                            isSelected
                                              ? undefined
                                              : `${color}.300`
                                          }
                                          _hover={{ opacity: 0.8 }}
                                          fontSize="xs"
                                          fontWeight="500"
                                          px={3}
                                          py={1}
                                          borderRadius="full"
                                          transition="all 0.2s"
                                        >
                                          {categoryName}
                                        </Box>
                                      </WrapItem>
                                    );
                                  })}
                            </Wrap>
                          </Box>

                          {/* Platform Filters */}
                          <Box>
                            <HStack
                              justify="space-between"
                              align="center"
                              mb={3}
                            >
                              <Text
                                fontSize="sm"
                                fontWeight="500"
                                color="gray.600"
                                className="coconat-regular-text"
                              >
                                Filter by Platform ({selectedPlatforms.length}{" "}
                                selected)
                              </Text>
                              {selectedPlatforms.length > 0 && (
                                <Text
                                  fontSize="xs"
                                  color="colorPalette.500"
                                  cursor="pointer"
                                  onClick={() => {
                                    setSelectedPlatforms([]);
                                    setCurrentPage(1);
                                  }}
                                  _hover={{ color: "colorPalette.400" }}
                                  fontWeight="500"
                                >
                                  Clear Platforms
                                </Text>
                              )}
                            </HStack>
                            <Wrap gap={2}>
                              {isInitialLoading
                                ? // Show skeleton chips for platforms
                                  Array.from({ length: 2 }, (_, i) => (
                                    <WrapItem key={i}>
                                      <Skeleton
                                        height="6"
                                        width={i === 0 ? "70px" : "90px"}
                                        borderRadius="full"
                                      />
                                    </WrapItem>
                                  ))
                                : availablePlatforms.map((platform) => {
                                    const platformConfig: Record<string, { src: string; height: string; color: string }> = {
                                      'Polymarket': { src: '/icons/platforms/polymarket_txt_logo.svg', height: '15px', color: '#1A56F7' },
                                      'Kalshi': { src: '/icons/platforms/kalshi_txt_logo.svg', height: '13px', color: '#00D991' },
                                      'Myriad': { src: '/icons/platforms/myriad_txt_logo.svg', height: '15px', color: '#9333EA' },
                                      'Opinion': { src: '/icons/platforms/opinion_txt_logo.svg', height: '15px', color: '#ED6432' },
                                    };
                                    const config = platformConfig[platform] || { src: '', height: '15px', color: '#6B7280' };
                                    const isSelected =
                                      selectedPlatforms.includes(platform);
                                    return (
                                      <WrapItem key={platform}>
                                        <Box
                                          as="button"
                                          cursor="pointer"
                                          onClick={() => {
                                            handlePlatformToggle(platform);
                                          }}
                                          bg={
                                            isSelected
                                              ? config.color
                                              : "transparent"
                                          }
                                          borderWidth="1px"
                                          borderColor={config.color}
                                          _hover={{ opacity: 0.8 }}
                                          fontSize="xs"
                                          fontWeight="500"
                                          px={3}
                                          py={1.5}
                                          borderRadius="full"
                                          transition="all 0.2s"
                                          display="flex"
                                          alignItems="center"
                                          gap={2}
                                          height="28px"
                                        >
                                          {config.src ? (
                                            <img
                                              src={config.src}
                                              alt={platform}
                                              style={{
                                                height: config.height,
                                                width: 'auto',
                                                objectFit: 'contain',
                                                filter: isSelected ? 'brightness(0) invert(1)' : 'none',
                                                transition: 'filter 0.2s'
                                              }}
                                            />
                                          ) : (
                                            platform
                                          )}
                                        </Box>
                                      </WrapItem>
                                    );
                                  })}
                            </Wrap>
                          </Box>
                        </VStack>
                      )}
                    </>
                  )}
                </Box>
              </Box>

              {/* Table Section - Full Width */}
              <Box data-testid="market-table">
                <MarketTable
                  events={isMobile ? mobileMarkets : paginatedMarkets}
                  expandedEvents={expandedEvents}
                  eventMarkets={eventMarkets}
                  onSort={handleSort}
                  sortColumn={sortColumn}
                  sortDirection={sortDirection}
                  getCategoryColor={getCategoryColor}
                  onToggleEvent={toggleEventExpansion}
                  loading={isInitialLoading || isFilterLoading}
                />
              </Box>
            </VStack>
          )}

          {!isInitialLoading && (
            <Box p={{ base: 4, md: 6 }} pt={6}>
              {/* Load More and Pagination */}
              <VStack gap={4}>
                {/* Mobile Load More Button */}
                {isMobile && (hasMoreMobileItems || (mobileMarkets.length < totalEvents)) && (
                  <Button
                    variant="outline"
                    borderColor="colorPalette.500"
                    color="colorPalette.500"
                    _hover={{
                      bg: "colorPalette.500",
                      color: "fg",
                      borderColor: "colorPalette.500",
                    }}
                    borderRadius="8px"
                    onClick={() => {
                      if (hasMoreMobileItems) {
                        // Show more items from already loaded events
                        loadMoreMobileItems();
                      } else {
                        // Fetch more events from API by increasing itemsPerPage
                        setItemsPerPage(prev => prev + 25);
                      }
                    }}
                    loading={hasMoreMobileItems ? isMobileLoading : loading}
                    loadingText="Loading more..."
                    size="md"
                    w="full"
                    maxW="300px"
                  >
                    Load More
                  </Button>
                )}

                {/* Desktop Load More Button for API data */}
                {!isMobile &&
                  allEvents.length < totalEvents &&
                  allEvents.length < API_CONFIG.LIMITS.MAX_EVENTS && (
                    <Button
                      variant="outline"
                      borderColor="colorPalette.500"
                      color="colorPalette.500"
                      _hover={{
                        bg: "colorPalette.500",
                        color: "fg",
                        borderColor: "colorPalette.500",
                      }}
                      borderRadius="8px"
                      onClick={loadMoreData}
                      loading={loading}
                      size="sm"
                      display="none"
                    >
                      Load More Data ({totalEvents - allEvents.length}{" "}
                      remaining)
                    </Button>
                  )}

                {/* Pagination with Items per page - Hidden on Mobile */}
                {!isMobile && (
                  <VStack gap={4} w="full">
                    <HStack justify="space-between" w="full">
                      <HStack gap={2} align="center">
                        <Text
                          fontSize="sm"
                          color="gray.600"
                          className="coconat-regular-text"
                        >
                          Showing {startIndex + 1} to{" "}
                        </Text>

                        <HStack gap={0} align="center">
                          {[10, 25, 50].map((size, index) => (
                            <HStack key={size} gap={0}>
                              <Text
                                fontSize="sm"
                                color={
                                  itemsPerPage === size
                                    ? "colorPalette.500"
                                    : "fg.muted"
                                }
                                cursor="pointer"
                                fontWeight={
                                  itemsPerPage === size ? "600" : "400"
                                }
                                onClick={() => {
                                  setItemsPerPage(size);
                                  setCurrentPage(1);
                                }}
                                _hover={{ color: "colorPalette.500" }}
                                px={1}
                                borderRadius="4px"
                                bg={
                                  itemsPerPage === size
                                    ? "colorPalette.500/10"
                                    : "transparent"
                                }
                                border={
                                  itemsPerPage === size ? "1px solid" : "none"
                                }
                                borderColor={
                                  itemsPerPage === size
                                    ? "colorPalette.500"
                                    : "transparent"
                                }
                              >
                                {size}
                              </Text>
                              {index < 2 && (
                                <Text fontSize="sm" color="gray.600" mx={1}>
                                  -
                                </Text>
                              )}
                            </HStack>
                          ))}
                        </HStack>

                        <Text
                          fontSize="sm"
                          color="gray.600"
                          className="coconat-regular-text"
                          ml={2}
                        >
                          of {totalEvents} results
                        </Text>
                      </HStack>

                      <HStack gap={2}>
                        <IconButton
                          variant="ghost"
                          size="sm"
                          color="gray.600"
                          _hover={{
                            bg: "bg.subtle",
                            color: "colorPalette.500",
                          }}
                          _disabled={{ opacity: 0.5, cursor: "not-allowed" }}
                          borderRadius="8px"
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage(currentPage - 1)}
                        >
                          <ChevronLeft />
                        </IconButton>

                        <HStack gap={1} align="center">
                          <Text
                            fontSize="sm"
                            color="gray.600"
                            className="coconat-regular-text"
                          >
                            Page
                          </Text>
                          <Input
                            value={pageInputValue}
                            onChange={(e) => {
                              const value = e.target.value;
                              setPageInputValue(value);
                              // Only update currentPage if value is a valid number in range
                              if (value !== "") {
                                const newPage = parseInt(value);
                                if (
                                  !isNaN(newPage) &&
                                  newPage >= 1 &&
                                  newPage <= totalPages
                                ) {
                                  setCurrentPage(newPage);
                                }
                              }
                            }}
                            onBlur={(e) => {
                              const value = e.target.value;
                              const newPage = parseInt(value);
                              if (
                                isNaN(newPage) ||
                                newPage < 1 ||
                                value === ""
                              ) {
                                setCurrentPage(1);
                                setPageInputValue("1");
                              } else if (newPage > totalPages) {
                                setCurrentPage(totalPages);
                                setPageInputValue(totalPages.toString());
                              } else {
                                setPageInputValue(newPage.toString());
                              }
                            }}
                            size="xs"
                            w="50px"
                            textAlign="center"
                            bg="bg.subtle"
                            border="2px solid"
                            borderColor="bg.subtle"
                            fontSize="sm"
                          />
                          <Text
                            fontSize="sm"
                            color="gray.600"
                            className="coconat-regular-text"
                          >
                            of {totalPages}
                          </Text>
                        </HStack>

                        <IconButton
                          variant="ghost"
                          size="sm"
                          color="gray.600"
                          _hover={{
                            bg: "bg.subtle",
                            color: "colorPalette.500",
                          }}
                          _disabled={{ opacity: 0.5, cursor: "not-allowed" }}
                          borderRadius="8px"
                          disabled={currentPage === totalPages}
                          onClick={() => setCurrentPage(currentPage + 1)}
                        >
                          <ChevronRight />
                        </IconButton>
                      </HStack>
                    </HStack>
                  </VStack>
                )}

                {/* Mobile Results Counter and Loading */}
                {isMobile && (
                  <VStack gap={3}>
                    <Text
                      fontSize="sm"
                      color="gray.600"
                      textAlign="center"
                      className="coconat-regular-text"
                    >
                      Showing {mobileMarkets.length} of {totalEvents}{" "}
                      results
                    </Text>

                    {isMobileLoading && (
                      <Text
                        fontSize="sm"
                        color="colorPalette.500"
                        textAlign="center"
                      >
                        Loading more events...
                      </Text>
                    )}
                  </VStack>
                )}
              </VStack>
            </Box>
          )}
        </Box>

        {/* Mobile Footer - Outside the box */}
        {isMobile && (
          <Text fontSize="xs" color="gray.700" textAlign="center" mb={4} >
            © 2025 Wandly - Your Prediction Wand
          </Text>
        )}

        {/* Event Details Modal */}
        <EventDetailsModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          event={selectedEvent}
        />
      </VStack>
    </Box>
  );
};

// Main component with Suspense boundary
export const MarketPage = () => {
  return (
    <Suspense fallback={<Box />}>
      <MarketPageContent />
    </Suspense>
  );
};

