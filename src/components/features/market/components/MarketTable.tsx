import React from "react";
import { Box, HStack, VStack, Text, Table, Badge, IconButton, useBreakpointValue, Grid, Image, Skeleton, SkeletonCircle } from "@chakra-ui/react";
import {
  ExternalLink,
  ChevronUp,
  ChevronDown,
  Bitcoin,
  Vote,
  Trophy,
  Film,
  Briefcase,
  FlaskConical,
  Cpu,
  BarChart3,
  type LucideIcon
} from "lucide-react";
import type { MarketEvent, Market } from "../types";
import { getCategoryName } from "@/utils/categoryUtils";
import { formatCompactCurrency } from "@/lib/utils/formatters";
import { getMarketUrlWithAutoReferral } from "@/lib/utils/marketUrls";

// Helper function to format date as dd/mm/yy
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear().toString().slice(-2);
  return `${day}/${month}/${year}`;
};

// Helper function to clean title by removing date patterns
const cleanTitle = (title: string) => {
  return title
    // With time: "- October 8, 5PM ET"
    .replace(/\s*[-–—]\s*(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{1,2}(:\d{2})?\s*(AM|PM|am|pm)\s*(ET|PT|CT|MT|EST|PST|CST|MST)?.*$/i, '')
    // Without time: "- October 8" or "- October 8, 2025"
    .replace(/\s*[-–—]\s*(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(,?\s+\d{4})?$/i, '')
    // Abbreviated months
    .replace(/\s*[-–—]\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}(,?\s+\d{4})?$/i, '')
    // Numeric dates
    .replace(/\s*[-–—]\s*\d{1,2}\/(0?[1-9]|1[0-2])\/(20)?\d{2}$/i, '')
    .replace(/\s*[-–—]\s*(0?[1-9]|1[0-2])\/(0?[1-9]|[12]\d|3[01])\/(20)?\d{2}$/i, '')
    .trim();
};

// Helper function to determine if a market is open or closed
const isMarketOpen = (market: { closed?: boolean; endDate?: string; event?: { endDate?: string; end_date?: string }; end_date?: string; market_title?: string }): boolean => {
  if (market.closed !== undefined) {
    return !market.closed;
  }
  const endDate = market.endDate || market.event?.endDate || market.event?.end_date || market.end_date;
  if (!endDate) return true;
  const now = new Date();
  const marketEndDate = new Date(endDate);
  return now < marketEndDate;
};

// Helper function to get market status tag
const getMarketStatusTag = (market: { closed?: boolean; endDate?: string; event?: { endDate?: string; end_date?: string }; end_date?: string }) => {
  const isOpen = isMarketOpen(market);
  if (isOpen) return null;
  return (
    <Box
      as="span"
      bg="red.500"
      color="white"
      fontSize="2xs"
      px={2}
      py={1}
      borderRadius="sm"
      fontWeight="600"
    >
      CLOSED
    </Box>
  );
};

interface MarketTableProps {
  events: MarketEvent[];
  expandedEvents: Set<string>;
  eventMarkets: Record<string, Market[]>;
  onSort: (column: string) => void;
  sortColumn: string | null;
  sortDirection: "asc" | "desc";
  getCategoryColor?: (category: string) => string;
  onToggleEvent?: (eventId: string) => void;
  loading?: boolean;
}

// Removed unused getMarketTitle function

const getCategoryIcon = (event: MarketEvent): LucideIcon => {
  const category = event.normalized_category || event.category;
  switch (category?.toLowerCase()) {
    case "crypto":
    case "cryptocurrency":
      return Bitcoin;
    case "politics":
    case "election":
      return Vote;
    case "sports":
      return Trophy;
    case "pop-culture":
    case "entertainment":
      return Film;
    case "business":
    case "economics":
      return Briefcase;
    case "science":
      return FlaskConical;
    case "technology":
      return Cpu;
    default:
      return BarChart3;
  }
};

const getSortIcon = (column: string, sortColumn: string | null, sortDirection: "asc" | "desc") => {
  if (sortColumn !== column || sortColumn === null) {
    return null; // Don't show any icon when no sorting is active
  }

  return sortDirection === "asc"
    ? <ChevronUp size={14} style={{ color: "var(--colors-colorPalette-500)" }} />
    : <ChevronDown size={14} style={{ color: "var(--colors-colorPalette-500)" }} />;
};

// Removed unused MultiplePlatformLogos component

const PlatformLogo = ({ platform, size = "24px" }: { platform: string; size?: string }) => {
  const getPlatformLogoConfig = (platformName: string) => {
    switch (platformName.toLowerCase()) {
      case 'polymarket':
        return {
          src: '/icons/platforms/polymarket_txt_logo.svg',
          alt: 'Polymarket',
          height: size === "24px" ? "20px" : size === "18px" ? "14px" : size === "20px" ? "16px" : size // Polymarket smaller
        };
      case 'kalshi':
        return {
          src: '/icons/platforms/kalshi_txt_logo.svg',
          alt: 'Kalshi',
          height: size === "24px" ? "14px" : size === "18px" ? "12px" : size === "20px" ? "12px" : size // Kalshi smaller
        };
      case 'myriad':
        return {
          src: '/icons/platforms/myriad_txt_logo.svg',
          alt: 'Myriad',
          height: size === "24px" ? "20px" : size === "18px" ? "18px" : size
        };
      case 'opinion':
        return {
          src: '/icons/platforms/opinion_txt_logo.svg',
          alt: 'Opinion',
          height: size === "24px" ? "18px" : size === "18px" ? "16px" : size
        };
      default:
        return null;
    }
  };

  const logoConfig = getPlatformLogoConfig(platform);

  if (!logoConfig) {
    return (
      <Text fontSize="sm" fontWeight="500" color="gray.300">
        {platform}
      </Text>
    );
  }

  return (
    <Box>
      <Image
        src={logoConfig.src}
        alt={logoConfig.alt}
        height={logoConfig.height}
        objectFit="contain"
        onError={(e) => {
          const target = e.target as HTMLImageElement;
          const parent = target.parentElement;
          if (parent) {
            parent.innerHTML = `<span style="font-size: 14px; font-weight: 500; color: var(--colors-gray-300);">${platform}</span>`;
          }
        }}
      />
    </Box>
  );
};

// Removed unused MarketIcon component

const EventIcon = ({
  event,
  size = "32px",
  getCategoryColor
}: {
  event: MarketEvent;
  size?: string;
  getCategoryColor?: (category: string) => string;
}) => {
  const imageUrl = event.image_url;
  const IconComponent = getCategoryIcon(event);
  const iconSize = size === "32px" ? 16 : 20;
  const categoryName = getCategoryName(event);
  const colorBase = getCategoryColor ? getCategoryColor(categoryName) : "blue";

  if (imageUrl) {
    return (
      <Box
        w={size}
        h={size}
        flexShrink={0}
        borderRadius="6px"
        overflow="hidden"
        bg={`${colorBase}.300/15`}
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Image
          src={imageUrl}
          alt={event.title}
          w="full"
          h="full"
          objectFit="cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            const parent = target.parentElement;
            if (parent) {
              const iconWrapper = document.createElement('div');
              iconWrapper.style.display = 'flex';
              iconWrapper.style.alignItems = 'center';
              iconWrapper.style.justifyContent = 'center';
              iconWrapper.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></svg>`;
              parent.appendChild(iconWrapper);
            }
          }}
        />
      </Box>
    );
  }

  return (
    <Box
      w={size}
      h={size}
      flexShrink={0}
      borderRadius="6px"
      overflow="hidden"
      bg={`${colorBase}.300/15`}
      display="flex"
      alignItems="center"
      justifyContent="center"
      color={`${colorBase}.300`}
    >
      <IconComponent size={iconSize} />
    </Box>
  );
};


interface Outcome {
  percentage: number;
  outcome_name?: string;
  ask_price?: number;
  current_price?: number;
}

const ProportionalBar = ({ outcomes, fullWidth = false }: { outcomes: Outcome[]; fullWidth?: boolean }) => {
  // Get the first two outcomes (usually Yes/No)
  const firstOutcome = outcomes[0];
  const secondOutcome = outcomes[1];

  if (!firstOutcome || !secondOutcome) return null;

  // Calculate proportions based on current_price
  const firstPrice = firstOutcome.current_price ?? firstOutcome.percentage / 100;
  const secondPrice = secondOutcome.current_price ?? secondOutcome.percentage / 100;

  // Helper function to format percentage
  const getPricePercentage = (price: number) => `${(price * 100).toFixed(1)}%`;

  // Colors matching the competition positions table style
  const outcome1Color = '#39BE89';  // Green for labels
  const outcome2Color = '#D34A5C';  // Red for labels
  const outcome1BarColor = '#228B5B';  // Darker green for bar
  const outcome2BarColor = '#9E3344';  // Darker red for bar

  return (
    <HStack w="100%" maxW={fullWidth ? "100%" : "180px"} mx="auto" gap={1} align="center">
      {/* Left label */}
      <Text
        fontSize="8px"
        color={outcome1Color}
        fontWeight="600"
        textTransform="uppercase"
        whiteSpace="nowrap"
        minW="24px"
        textAlign="right"
      >
        {firstOutcome.outcome_name || "Yes"}
      </Text>
      {/* Horizontal dual bar */}
      <Box position="relative" flex={1} h="14px" borderRadius="3px" overflow="hidden">
        {/* Bar segments */}
        <HStack w="100%" h="100%" position="absolute" top={0} left={0} gap={0}>
          <Box w={`${firstPrice * 100}%`} h="100%" bg={outcome1BarColor} />
          <Box w={`${secondPrice * 100}%`} h="100%" bg={outcome2BarColor} />
        </HStack>
        {/* Percentage labels inside */}
        <HStack position="absolute" top={0} left={0} w="100%" h="100%" align="center" justify="space-between" px="4px" gap={0}>
          <Text fontSize="8px" fontWeight="700" color="white">
            {getPricePercentage(firstPrice)}
          </Text>
          <Text fontSize="8px" fontWeight="700" color="white">
            {getPricePercentage(secondPrice)}
          </Text>
        </HStack>
      </Box>
      {/* Right label */}
      <Text
        fontSize="8px"
        color={outcome2Color}
        fontWeight="600"
        textTransform="uppercase"
        whiteSpace="nowrap"
        minW="24px"
        textAlign="left"
      >
        {secondOutcome.outcome_name || "No"}
      </Text>
    </HStack>
  );
};

const ExpandedMarketRow = ({
  relatedMarkets,
  event,
}: {
  relatedMarkets: Market[];
  event: MarketEvent;
}) => (
  <Table.Row
    bg="gray.950/10"
    borderBottom="none"
    borderLeft="2px solid"
    borderLeftColor="teal.500"
    borderRight="2px solid"
    borderRightColor="teal.500"
  >
    <Table.Cell colSpan={6} p={0}>
      <Box
        bg="gray.950/15"
        overflow="hidden"
      >
        {/* Compact Header */}
        <HStack
          py={3}
          px={8}
          bg="gray.900/20"
          borderBottom="1px solid"
          borderColor="gray.800"
          gap={4}
          justify="space-between"
        >
          <Box flex={1} minW="120px" maxW="280px">
            <Text fontSize="10px" color="gray.500" fontWeight="600" textTransform="uppercase">
              Market
            </Text>
          </Box>
          <Box w="200px" textAlign="center">
            <Text fontSize="10px" color="gray.500" fontWeight="600" textTransform="uppercase">
              Outcomes
            </Text>
          </Box>
          <Box w="80px" textAlign="center">
            <Text fontSize="10px" color="gray.500" fontWeight="600" textTransform="uppercase">
              Volume
            </Text>
          </Box>
          <Box w="80px" textAlign="center">
            <Text fontSize="10px" color="gray.500" fontWeight="600" textTransform="uppercase">
              Ends
            </Text>
          </Box>
        </HStack>

        {/* Compact Rows */}
        {relatedMarkets
          .sort((a, b) => (b.volume_24h || 0) - (a.volume_24h || 0))
          .slice(0, 10)
          .map((market) => {
            if (!market.outcomes || market.outcomes.length === 0) return null;

            const outcomesWithPercentages = market.outcomes.map((outcome) => ({
              ...outcome,
              percentage: outcome.current_price * 100,
            }));

            return (
              <HStack
                key={market.market_id}
                py={3}
                px={8}
                borderBottom="1px solid"
                borderColor="gray.800"
                _hover={{ bg: 'gray.950/50' }}
                transition="all 0.2s"
                gap={4}
                justify="space-between"
              >
                {/* Market Title */}
                <Box flex={1} minW="120px" maxW="280px">
                  <HStack gap={2} align="center">
                    <Text
                      fontSize="12px"
                      fontWeight="400"
                      color="gray.300"
                      overflow="hidden"
                      textOverflow="ellipsis"
                      whiteSpace="nowrap"
                    >
                      {cleanTitle(market.market_title)}
                    </Text>
                    {getMarketStatusTag(market)}
                  </HStack>
                </Box>

                {/* Outcome Tags */}
                <HStack w="200px" gap={2}>
                  {outcomesWithPercentages.slice(0, 2).map((outcome, idx) => {
                    const isYes = idx === 0;
                    const tagColor = isYes ? "#39BE89" : "#D34A5C";
                    const tagBg = isYes ? "rgba(57, 190, 137, 0.15)" : "rgba(211, 74, 92, 0.15)";
                    return (
                      <Box
                        key={outcome.outcome_name || idx}
                        bg={tagBg}
                        border="1px solid"
                        borderColor={tagColor}
                        borderRadius="6px"
                        px={2}
                        py={1}
                        flex={1}
                      >
                        <HStack justify="space-between" gap={1}>
                          <Text fontSize="10px" fontWeight="600" color={tagColor} textTransform="uppercase">
                            {outcome.outcome_name || (isYes ? "Yes" : "No")}
                          </Text>
                          <Text fontSize="11px" fontWeight="700" color={tagColor}>
                            {outcome.percentage.toFixed(1)}%
                          </Text>
                        </HStack>
                      </Box>
                    );
                  })}
                </HStack>

                {/* Volume */}
                <Box w="80px" textAlign="center">
                  <Text fontSize="11px" color="gray.400">
                    {market.volume_24h > 0 ? formatCompactCurrency(market.volume_24h) : '-'}
                  </Text>
                </Box>

                {/* End Date */}
                <Box w="80px" textAlign="center">
                  <Text fontSize="11px" color="gray.500">
                    {(market.end_date || event.end_date)
                      ? formatDate(market.end_date || event.end_date)
                      : "-"}
                  </Text>
                </Box>
              </HStack>
            );
          })}
      </Box>
    </Table.Cell>
  </Table.Row>
);

const MobileSkeletonCard = () => (
  <Box
    bg="rgba(10, 10, 10, 0.4)"
    backdropFilter="blur(12px)"
    borderRadius="20px"
    border="1px solid"
    borderColor="rgba(255, 255, 255, 0.15)"
    overflow="hidden"
    boxShadow="0 4px 16px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.05)"
  >
    <Box p={{ base: 3, md: 6 }}>
    <VStack align="stretch" gap={3}>
      {/* Top row - badges skeleton */}
      <HStack gap={2} justify="space-between">
        <HStack gap={2}>
          <Skeleton height="6" width="60px" borderRadius="full" />
          <Skeleton height="6" width="50px" borderRadius="md" />
        </HStack>
        <SkeletonCircle size="6" />
      </HStack>

      {/* Title row skeleton */}
      <HStack gap={2}>
        <SkeletonCircle size="8" />
        <VStack align="start" flex={1} gap={1}>
          <Skeleton height="4" width="80%" />
          <Skeleton height="3" width="60%" />
        </VStack>
      </HStack>

      {/* Date skeleton */}
      <Skeleton height="3" width="40%" />

      {/* Financial stats skeleton */}
      <HStack justify="space-between">
        <VStack align="start" gap={1}>
          <Skeleton height="3" width="50px" />
          <Skeleton height="4" width="40px" />
        </VStack>
        <VStack align="end" gap={1}>
          <Skeleton height="3" width="45px" />
          <Skeleton height="4" width="38px" />
        </VStack>
      </HStack>
    </VStack>
    </Box>
    {/* Button skeleton */}
    <Box
      w="full"
      p={4}
      bg="gray.900/20"
      borderTop="1px solid"
      borderColor="border.subtle"
      borderBottomRadius="18px"
    >
      <HStack justify="center" gap={2}>
        <Skeleton height="4" width="100px" />
      </HStack>
    </Box>
  </Box>
);

const DesktopSkeletonRow = () => (
  <Table.Row bg="gray.950/10" style={{ height: "60px" }}>
    <Table.Cell p={4}>
      <HStack gap={3}>
        <SkeletonCircle size="8" />
        <Box flex={1}>
          <Skeleton height="4" width="70%" />
        </Box>
      </HStack>
    </Table.Cell>
    <Table.Cell py={4}>
      <Skeleton height="5" width="60px" borderRadius="full" />
    </Table.Cell>
    <Table.Cell py={4}>
      <Skeleton height="6" width="70px" borderRadius="full" />
    </Table.Cell>
    <Table.Cell py={4}>
      <Skeleton height="4" width="50px" />
    </Table.Cell>
    <Table.Cell py={4}>
      <Skeleton height="4" width="70px" />
    </Table.Cell>
    <Table.Cell py={4}>
      <SkeletonCircle size="6" />
    </Table.Cell>
  </Table.Row>
);

const MobileEventCard = ({
  event,
  getCategoryColor,
  expandedEvents,
  onToggleEvent,
  eventMarkets
}: {
  event: MarketEvent;
  getCategoryColor?: (category: string) => string;
  expandedEvents: Set<string>;
  onToggleEvent?: (eventId: string) => void;
  eventMarkets: Record<string, Market[]>;
}) => {
  const isExpanded = expandedEvents.has(event.event_id);
  const markets = eventMarkets[event.event_id] || [];

  return (
    <Box
      bg="rgba(10, 10, 10, 0.4)"
      backdropFilter="blur(12px)"
      border="1px solid"
      borderColor="rgba(255, 255, 255, 0.15)"
      borderRadius="20px"
      position="relative"
      transition="all 0.3s"
      overflow="hidden"
      boxShadow={isExpanded ? "0 4px 20px rgba(20, 184, 166, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.05)" : "0 4px 16px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.05)"}
    >
      <Box
        p={{ base: 3, md: 6 }}
      >
    {/* First Row - Category Badge and External Link */}
    <HStack gap={2} mb={4} justify="space-between" align="center">
      <Badge
        fontSize="xs"
        px={3}
        py={1}
        borderRadius="full"
        flexShrink={0}
        bg={`${getCategoryColor ? getCategoryColor(getCategoryName(event)) : "blue"}.300/15`}
        borderColor={`${getCategoryColor ? getCategoryColor(getCategoryName(event)) : "blue"}.300`}
        color={`${getCategoryColor ? getCategoryColor(getCategoryName(event)) : "blue"}.300`}
        border="1px solid"
      >
        {getCategoryName(event)}
      </Badge>
      <IconButton
        variant="ghost"
        size="xs"
        color="gray.600"
        flexShrink={0}
        _hover={{ bg: "bg.subtle", color: "teal.500" }}
        borderRadius="8px"
        onClick={(e) => {
          e.stopPropagation();
          window.open(getMarketUrlWithAutoReferral(event.url), "_blank");
        }}
      >
        <ExternalLink size={14} />
      </IconButton>
    </HStack>

    {/* Header Row - Title */}
    <HStack gap={2} mb={3} flex={1} minW={0}>
      <EventIcon event={event} size="32px" getCategoryColor={getCategoryColor} />
      <Text
        fontSize="sm"
        fontWeight="600"
        color="gray.300"
        lineHeight="1.4"
        className="coconat-regular-text"
        style={{
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
        title={event.title}
        flex={1}
      >
        {cleanTitle(event.title)}
      </Text>
    </HStack>

    {/* Middle Row - Date */}
    <HStack justify="flex-start" align="center" mb={4}>
      <Text fontSize="xs" color="gray.600" className="coconat-regular-text">
        {formatDate(event.start_date)} - {formatDate(event.end_date)}
      </Text>
    </HStack>

    {/* Bottom Row - Financial Stats Grid */}
    <Grid templateColumns="repeat(2, 1fr)" gap={3}>
      <Box textAlign="left">
        <Text fontSize="xs" color="gray.600" mb={1} fontWeight="500">
          Vol 24h
        </Text>
        <Text fontSize="md" fontWeight="600" color="gray.300">
          {formatCompactCurrency(event.total_volume_24h || 0)}
        </Text>
      </Box>
      <Box textAlign="right" display="flex" justifyContent="flex-end" alignItems="center">
        <PlatformLogo platform={event.platform} size="20px" />
      </Box>
    </Grid>

      {/* Expanded Markets Section */}
      {isExpanded && markets.length > 0 && (
        <VStack align="stretch" gap={3} mt={4} pt={4} borderTop="1px solid" borderColor="border.subtle">
          <Text fontSize="sm" fontWeight="600" color="gray.300">
            Markets ({markets.length})
          </Text>
          {markets
            .sort((a, b) => {
              // Sort by volume 24h in descending order
              const volumeA = a.volume_24h || 0;
              const volumeB = b.volume_24h || 0;
              return volumeB - volumeA;
            })
            .slice(0, 10) // Limit to maximum 10 markets
            .map((market) => {
              if (!market.outcomes || market.outcomes.length === 0) return null;

              return (
                <Box
                  key={market.market_id}
                  bg="rgba(20, 20, 20, 0.5)"
                  backdropFilter="blur(8px)"
                  p={3}
                  borderRadius="xl"
                  border="1px solid"
                  borderColor="rgba(255, 255, 255, 0.12)"
                  boxShadow="inset 0 1px 0 rgba(255, 255, 255, 0.03)"
                >
                  <VStack align="stretch" gap={7}>
                    {/* Market Title and Status */}
                    <HStack justify="space-between" align="start">
                      <Text fontSize="md" fontWeight="600" color="gray.300" flex={1} lineHeight="1.3" className="coconat-regular-text">
                        {cleanTitle(market.market_title)}
                      </Text>
                      {getMarketStatusTag(market)}
                    </HStack>

                    {/* Outcome Tags */}
                    <HStack gap={2} flexWrap="wrap">
                      {market.outcomes && market.outcomes.length > 0 ? (
                        market.outcomes.slice(0, 2).map((outcome, idx) => {
                          const price = outcome.current_price || 0;
                          const isYes = idx === 0;
                          const tagColor = isYes ? "#39BE89" : "#D34A5C";
                          const tagBg = isYes ? "#39BE89/15" : "#D34A5C/15";
                          return (
                            <Box
                              key={outcome.outcome_name || idx}
                              bg={tagBg}
                              border="1px solid"
                              borderColor={tagColor}
                              borderRadius="8px"
                              px={3}
                              py={1.5}
                              flex={1}
                            >
                              <HStack justify="space-between">
                                <Text fontSize="xs" fontWeight="600" color={tagColor} textTransform="uppercase">
                                  {outcome.outcome_name || (isYes ? "Yes" : "No")}
                                </Text>
                                <Text fontSize="sm" fontWeight="700" color={tagColor}>
                                  {(price * 100).toFixed(1)}%
                                </Text>
                              </HStack>
                            </Box>
                          );
                        })
                      ) : (
                        <Text fontSize="xs" color="gray.500">No outcomes available</Text>
                      )}
                    </HStack>

                    {/* Market Stats */}
                    <Grid templateColumns="repeat(2, 1fr)" gap={2}>
                      <Box>
                        <Text fontSize="xs" color="gray.600" mb={1}>
                          Volume 24h
                        </Text>
                        <Text fontSize="sm" fontWeight="500" color="gray.300">
                          {market.volume_24h > 0 ? formatCompactCurrency(market.volume_24h) : '-'}
                        </Text>
                      </Box>
                      <Box textAlign="right">
                        <Text fontSize="xs" color="gray.600" mb={1}>
                          End Date
                        </Text>
                        <Text fontSize="sm" fontWeight="500" color="gray.300">
                          {(market.end_date || event.end_date) ? formatDate(market.end_date || event.end_date) : 'N/A'}
                        </Text>
                      </Box>
                    </Grid>
                  </VStack>
                </Box>
              );
            }).filter(Boolean)}
        </VStack>
      )}
      </Box>

      {/* See Markets Button - Outside the padded box */}
      <Box
        w="full"
        p={4}
        bg="gray.900/20"
        borderTop="1px solid"
        borderColor="border.subtle"
        borderBottomRadius="18px"
        cursor="pointer"
        onClick={() => onToggleEvent?.(event.event_id)}
        _hover={{ bg: "teal.500/10" }}
        transition="all 0.2s"
      >
        <HStack justify="center" gap={2}>
          <Box
            transition="transform 0.3s ease"
            transform={isExpanded ? "rotate(180deg)" : "rotate(0deg)"}
            display="flex"
            alignItems="center"
            justifyContent="center"
            color="gray.400"
          >
            <ChevronDown size={18} />
          </Box>
          <Text fontSize="sm" color="gray.400" fontWeight="600" className="coconat-demi">
            {isExpanded ? "Hide Markets" : "Show Markets"}
          </Text>
        </HStack>
      </Box>
    </Box>
  );
};

export const MarketTable = ({
  events,
  expandedEvents,
  eventMarkets,
  onSort,
  sortColumn,
  sortDirection,
  getCategoryColor,
  onToggleEvent,
  loading = false,
}: MarketTableProps) => {
  const isMobile = useBreakpointValue({ base: true, lg: false });

  // Events are already sorted by the server, use them as-is
  const sortedEvents = events;



  if (isMobile) {
    return (
      <VStack
        align="stretch"
        gap={5}
        transition="all 0.3s ease-in-out"
        px={2}
      >
        {loading ? (
          // Show skeleton cards during loading
          Array.from({ length: 5 }, (_, index) => (
            <MobileSkeletonCard key={index} />
          ))
        ) : (
          // Show actual events
          sortedEvents.map((event) => (
            <MobileEventCard
              key={event.event_id}
              event={event}
              getCategoryColor={getCategoryColor}
              expandedEvents={expandedEvents}
              onToggleEvent={onToggleEvent}
              eventMarkets={eventMarkets}
            />
          ))
        )}
      </VStack>
    );
  }

  return (
    <Box
      overflowX="auto"
      bg="transparent"
      transition="all 0.3s ease-in-out"
    >
      <Table.Root size="sm" minW="800px" bg="transparent" style={{ tableLayout: 'fixed' }}>
        <Table.Header borderTop="3px solid" borderTopColor="gray.950">
          <Table.Row bg="gray.950/10" borderBottom="2px solid" borderBottomColor="gray.950">
            <Table.ColumnHeader borderTopLeftRadius="12px" p={4} style={{ width: '35%' }}>
              {loading ? <Skeleton height="4" width="50px" /> : <Text>Event</Text>}
            </Table.ColumnHeader>
            <Table.ColumnHeader p={4} style={{ width: '15%' }}>
              {loading ? <Skeleton height="4" width="60px" /> : "Platform"}
            </Table.ColumnHeader>
            <Table.ColumnHeader p={4} style={{ width: '15%' }}>
              {loading ? <Skeleton height="4" width="65px" /> : "Category"}
            </Table.ColumnHeader>
            <Table.ColumnHeader
              cursor="pointer"
              onClick={(e) => {
                e.stopPropagation();
                onSort("total_volume_24h");
              }}
              color={sortColumn === "total_volume_24h" ? "colorPalette.500" : "inherit"}
              _hover={{ bg: "bg.subtle" }}
              bg={sortColumn === "total_volume_24h" ? "colorPalette.500/10" : "transparent"}
              p={4}
              style={{ width: '15%' }}
            >
              {loading ? (
                <Skeleton height="4" width="55px" />
              ) : (
                <HStack gap={2}>
                  <Text color={sortColumn === "total_volume_24h" ? "colorPalette.500" : "inherit"}>Vol 24h</Text>
                  {getSortIcon("total_volume_24h", sortColumn, sortDirection)}
                </HStack>
              )}
            </Table.ColumnHeader>
            <Table.ColumnHeader
              cursor="pointer"
              onClick={(e) => {
                e.stopPropagation();
                onSort("end_date");
              }}
              color={sortColumn === "end_date" ? "colorPalette.500" : "inherit"}
              _hover={{ bg: "bg.subtle" }}
              bg={sortColumn === "end_date" ? "colorPalette.500/10" : "transparent"}
              p={4}
              style={{ width: '15%' }}
            >
              {loading ? (
                <Skeleton height="4" width="65px" />
              ) : (
                <HStack gap={2}>
                  <Text color={sortColumn === "end_date" ? "colorPalette.500" : "inherit"}>End Date</Text>
                  {getSortIcon("end_date", sortColumn, sortDirection)}
                </HStack>
              )}
            </Table.ColumnHeader>
            <Table.ColumnHeader borderTopRightRadius="12px" p={4} style={{ width: '5%' }}></Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {loading ? (
            // Show skeleton rows during loading
            Array.from({ length: 8 }, (_, index) => (
              <DesktopSkeletonRow key={index} />
            ))
          ) : (
            sortedEvents.map((event) => {
              const isExpanded = expandedEvents.has(event.event_id);
              const markets = eventMarkets[event.event_id] || [];

              return (
                <React.Fragment key={event.event_id}>
                  <Table.Row
                    bg={isExpanded ? "teal.500/10" : "gray.950/20"}
                    _hover={{
                      bg: "teal.500/10",
                      borderLeftColor: "teal.500",
                      borderRightColor: "teal.500",
                      transform: "translateY(-1px)",
                      boxShadow: "0 4px 12px teal.500/20",
                      "& .chevron-icon": {
                        color: "teal.500"
                      }
                    }}
                    borderRadius="full"
                    style={{ height: "60px" }}
                    transition="all 0.2s ease"
                    borderLeft="2px solid"
                    borderLeftColor={isExpanded ? "teal.500" : "transparent"}
                    borderRight="2px solid"
                    borderRightColor={isExpanded ? "teal.500" : "transparent"}
                    cursor="pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleEvent?.(event.event_id);
                    }}
                  >
                    <Table.Cell
                      p={4}
                    >
                      <HStack gap={3}>
                        <Box className="chevron-icon" color="gray.500" transition="color 0.2s">
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </Box>
                        <EventIcon event={event} size="32px" getCategoryColor={getCategoryColor} />
                        <Box flex={1} minW={0}>
                          <Text
                            fontSize="sm"
                            fontWeight="500"
                            color="gray.300"
                            className="coconat-regular-text"
                            maxW={{ base: "200px", md: "300px", lg: "400px", xl: "500px" }}
                            style={{
                              display: "-webkit-box",
                              WebkitLineClamp: 1,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                            title={event.title}
                          >
                            {cleanTitle(event.title)}
                          </Text>
                        </Box>
                      </HStack>
                    </Table.Cell>
                    <Table.Cell py={4}>
                      <PlatformLogo platform={event.platform} />
                    </Table.Cell>
                    <Table.Cell py={4}>
                      <Badge
                        fontSize="xs"
                        px={3}
                        py={1}
                        borderRadius="full"
                        bg={`${getCategoryColor ? getCategoryColor(getCategoryName(event)) : "blue"}.300/15`}
                        borderColor={`${getCategoryColor ? getCategoryColor(getCategoryName(event)) : "blue"}.300`}
                        color={`${getCategoryColor ? getCategoryColor(getCategoryName(event)) : "blue"}.300`}
                        border="1px solid"
                      >
                        {getCategoryName(event)}
                      </Badge>
                    </Table.Cell>
                    <Table.Cell py={4}>
                      <Text fontSize="sm" fontWeight="500" color="gray.300">
                        {formatCompactCurrency(event.total_volume_24h)}
                      </Text>
                    </Table.Cell>
                    <Table.Cell py={4}>
                      <Text fontSize="sm" color="gray.300" className="coconat-regular-text">
                        {formatDate(event.end_date)}
                      </Text>
                    </Table.Cell>
                    <Table.Cell
                      py={4}
                    >
                      <IconButton
                        variant="ghost"
                        size="xs"
                        color="gray.600"
                        _hover={{ bg: "bg.subtle", color: "teal.500" }}
                        borderRadius="8px"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(getMarketUrlWithAutoReferral(event.url), "_blank");
                        }}
                      >
                        <ExternalLink />
                      </IconButton>
                    </Table.Cell>
                  </Table.Row>
                  {isExpanded && markets.length > 0 && (
                    <ExpandedMarketRow relatedMarkets={markets} event={event} />
                  )}
                </React.Fragment>
              );
            })
          )}
        </Table.Body>
      </Table.Root>
    </Box>
  );
};