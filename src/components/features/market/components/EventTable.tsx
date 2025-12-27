import React from "react";
import { Box, HStack, VStack, Text, Table, Badge, IconButton, useBreakpointValue, Grid, Image } from "@chakra-ui/react";
import { ExternalLink, ChevronUp, ChevronDown } from "lucide-react";
import type { MarketEvent, Market } from "../types";
import { getCategoryName } from "@/utils/categoryUtils";
import { getMarketUrlWithAutoReferral } from "@/lib/utils/marketUrls";

interface EventTableProps {
  events: MarketEvent[];
  expandedEvents: Set<string>;
  eventMarkets: Record<string, Market[]>;
  onSort: (column: string) => void;
  sortColumn: string | null;
  sortDirection: "asc" | "desc";
  getCategoryColor?: (category: string) => string;
  onEventClick?: (event: MarketEvent) => void;
  onToggleEvent?: (eventId: string) => void;
}

const getCategoryEmoji = (category: string) => {
  switch (category?.toLowerCase()) {
    case "crypto":
    case "cryptocurrency":
      return "₿";
    case "politics":
    case "election":
      return "🗳️";
    case "sports":
      return "⚽";
    case "pop-culture":
    case "entertainment":
      return "🎭";
    case "business":
    case "economics":
      return "💼";
    case "science":
      return "🔬";
    case "technology":
      return "💻";
    default:
      return "📊";
  }
};

const getSortIcon = (column: string, sortColumn: string | null, sortDirection: "asc" | "desc") => {
  if (sortColumn !== column || sortColumn === null) {
    return null;
  }

  return sortDirection === "asc"
    ? <ChevronUp size={14} style={{ color: "var(--colors-colorPalette-500)" }} />
    : <ChevronDown size={14} style={{ color: "var(--colors-colorPalette-500)" }} />;
};

const PlatformLogo = ({ platform, size = "24px" }: { platform: string; size?: string }) => {
  const getPlatformLogoConfig = (platformName: string) => {
    switch (platformName.toLowerCase()) {
      case 'polymarket':
        return {
          src: '/icons/platforms/polymarket_txt_logo.svg',
          alt: 'Polymarket',
          height: size
        };
      case 'kalshi':
        return {
          src: '/icons/platforms/kalshi_txt_logo.svg',
          alt: 'Kalshi',
          height: size === "24px" ? "12px" : size === "18px" ? "10px" : size
        };
      case 'myriad':
        return {
          src: '/icons/platforms/myriad_txt_logo.svg',
          alt: 'Myriad',
          height: size === "24px" ? "18px" : size === "18px" ? "16px" : size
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

const EventIcon = ({ event, size = "32px" }: { event: MarketEvent; size?: string }) => {
  const imageUrl = event.image_url;

  if (imageUrl) {
    return (
      <Box
        w={size}
        h={size}
        flexShrink={0}
        borderRadius="6px"
        overflow="hidden"
        bg="black"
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
            const parent = target.parentElement;
            if (parent) {
              parent.innerHTML = `<span style="font-size: ${size === "32px" ? "16px" : "20px"};">${getCategoryEmoji(event.category)}</span>`;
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
      bg="black"
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <Text fontSize={size === "32px" ? "16px" : "20px"}>
        {getCategoryEmoji(event.category)}
      </Text>
    </Box>
  );
};

const formatCompactCurrency = (amount: number) => {
  if (amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(1)}M`;
  } else if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(0)}K`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

interface Outcome {
  percentage: number;
  outcome_name?: string;
  ask_price?: number;
  current_price?: number;
}

const ProportionalBar = ({ outcomes }: { outcomes: Outcome[] }) => {
  // Get the first two outcomes (usually Yes/No)
  const firstOutcome = outcomes[0];
  const secondOutcome = outcomes[1];

  if (!firstOutcome || !secondOutcome) return null;

  // Calculate proportions based on current_price
  const firstPrice = firstOutcome.current_price ?? firstOutcome.percentage / 100;
  const secondPrice = secondOutcome.current_price ?? secondOutcome.percentage / 100;

  const getPricePercentage = (price: number) => `${(price * 100).toFixed(1)}%`;

  // Colors matching competition positions table style
  const outcome1Color = '#39BE89';  // Green
  const outcome2Color = '#D34A5C';  // Red
  const outcome1BarColor = '#228B5B'; // Darker green for bar
  const outcome2BarColor = '#9E3344'; // Darker red for bar

  return (
    <Box w="100%" maxW="140px" mx="auto">
      {/* Labels row */}
      <HStack justify="space-between" mb={0.5} gap={1}>
        <Text fontSize="9px" color={outcome1Color} fontWeight="600" textTransform="uppercase" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap" maxW="55px">
          {firstOutcome.outcome_name || "Yes"}
        </Text>
        <Text fontSize="9px" color={outcome2Color} fontWeight="600" textTransform="uppercase" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap" maxW="55px" textAlign="right">
          {secondOutcome.outcome_name || "No"}
        </Text>
      </HStack>
      {/* Dual horizontal bar */}
      <Box position="relative" w="100%" h="16px" borderRadius="4px" overflow="hidden">
        <HStack w="100%" h="100%" position="absolute" top={0} left={0} gap={0}>
          <Box w={`${firstPrice * 100}%`} h="100%" bg={outcome1BarColor} />
          <Box w={`${secondPrice * 100}%`} h="100%" bg={outcome2BarColor} />
        </HStack>
        <HStack position="absolute" top={0} left={0} w="100%" h="100%" align="center" justify="space-between" px="6%" gap={0}>
          <Text fontSize="9px" fontWeight="700" color="white">{getPricePercentage(firstPrice)}</Text>
          <Text fontSize="9px" fontWeight="700" color="white">{getPricePercentage(secondPrice)}</Text>
        </HStack>
      </Box>
    </Box>
  );
};

// Helper functions for market status
const isMarketOpen = (market: { endDate?: string; event?: { endDate?: string; end_date?: string }; end_date?: string }): boolean => {
  // Use market-specific endDate first, then fall back to event endDate, then market end_date
  const endDate = market.endDate || market.event?.endDate || market.event?.end_date || market.end_date;
  if (!endDate) return true; // If no end date, assume it's open
  const now = new Date();
  const marketEndDate = new Date(endDate);
  return now < marketEndDate;
};

const getMarketStatusTag = (market: { endDate?: string; event?: { endDate?: string; end_date?: string }; end_date?: string }) => {
  const isOpen = isMarketOpen(market);
  return (
    <Badge colorScheme={isOpen ? "green" : "red"} variant="subtle" fontSize="xs">
      {isOpen ? "OPEN" : "CLOSED"}
    </Badge>
  );
};

const ExpandedMarketRow = ({ markets, isLastEvent }: { markets: Market[]; isLastEvent?: boolean }) => (
  <Table.Row bg="black" borderBottom={isLastEvent ? "none" : "1px solid"} borderBottomColor="gray.400">
    <Table.Cell colSpan={6} p={0}>
      <Box
        bg="gray.950/30"
        overflow="hidden"
        mx={6}
      >
        {/* Compact Header */}
        <HStack
          py={3}
          px={6}
          bg="gray.900/50"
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
          <Box w="140px" textAlign="center">
            <Text fontSize="10px" color="gray.500" fontWeight="600" textTransform="uppercase">
              Outcomes
            </Text>
          </Box>
          <Box w="100px" textAlign="center">
            <Text fontSize="10px" color="gray.500" fontWeight="600" textTransform="uppercase">
              Change 24h
            </Text>
          </Box>
          <Box w="80px" textAlign="center">
            <Text fontSize="10px" color="gray.500" fontWeight="600" textTransform="uppercase">
              Volume
            </Text>
          </Box>
        </HStack>

        {/* Compact Rows */}
        {markets.map((market) => {
          const outcomesWithPercentages = market.outcomes.map(outcome => ({
            ...outcome,
            percentage: outcome.current_price * 100,
            change24hPercent: outcome.price_change_24h * 100
          }));

          const mainOutcome = outcomesWithPercentages.reduce((best, outcome) =>
            outcome.percentage > best.percentage ? outcome : best
          );

          return (
            <HStack
              key={market.market_id}
              py={3}
              px={6}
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
                    {market.market_title}
                  </Text>
                  {getMarketStatusTag(market)}
                </HStack>
              </Box>

              {/* Outcomes Bar */}
              <Box w="140px">
                <ProportionalBar outcomes={outcomesWithPercentages} />
              </Box>

              {/* Change 24h */}
              <Box w="100px" textAlign="center">
                <Text
                  fontSize="11px"
                  color={mainOutcome.change24hPercent >= 0 ? "#39BE89" : "#D34A5C"}
                >
                  {mainOutcome.change24hPercent >= 0 ? "+" : ""}{mainOutcome.change24hPercent.toFixed(1)}%
                </Text>
              </Box>

              {/* Volume */}
              <Box w="80px" textAlign="center">
                <Text fontSize="11px" color="gray.400">
                  {market.volume_24h > 0 ? formatCompactCurrency(market.volume_24h) : '-'}
                </Text>
              </Box>
            </HStack>
          );
        })}
      </Box>
    </Table.Cell>
  </Table.Row>
);

const MobileEventCard = ({
  event,
  getCategoryColor,
  onEventClick
}: {
  event: MarketEvent;
  getCategoryColor?: (category: string) => string;
  onEventClick: (event: MarketEvent) => void;
}) => (
  <Box
    bg="gray.950/30"
    border="1px solid"
    borderColor="gray.950/60"
    borderRadius="20px"
    p={5}
    _hover={{
      bg: "teal.500/10",
      borderColor: "teal.500"
    }}
    transition="all 0.2s ease"
    cursor="pointer"
    onClick={() => onEventClick(event)}
  >
    <HStack gap={2} mb={4} justify="space-between" align="center">
      <HStack gap={2} flexWrap="wrap">
        <Box
          px={3}
          py={1}
          borderRadius="full"
          flexShrink={0}
          bg="black"
          border="1px solid"
          borderColor="border.subtle"
          display="flex"
          alignItems="center"
          minHeight="24px"
        >
          <PlatformLogo platform={event.platform} size="18px" />
        </Box>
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
      </HStack>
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

    <HStack gap={2} mb={3} flex={1} minW={0}>
      <EventIcon event={event} size="32px" />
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
        {event.title}
      </Text>
    </HStack>

    <HStack justify="flex-start" align="center" mb={4}>
      <Text fontSize="xs" color="gray.600" className="coconat-regular-text">
        {new Date(event.startDate || event.start_date).toLocaleDateString()} - {new Date(event.endDate || event.end_date).toLocaleDateString()}
      </Text>
    </HStack>

    <Grid templateColumns="repeat(2, 1fr)" gap={3}>
      <Box textAlign="left">
        <Text fontSize="xs" color="gray.600" mb={1} fontWeight="500">
          Vol 24h
        </Text>
        <Text fontSize="md" fontWeight="600" color="gray.300">
          {formatCompactCurrency(event.total_volume_24h || 0)}
        </Text>
      </Box>
      <Box textAlign="right">
        <Text fontSize="xs" color="gray.600" mb={1} fontWeight="500">
          Markets
        </Text>
        <Text fontSize="md" fontWeight="600" color="gray.300">
          {event.markets_count}
        </Text>
      </Box>
    </Grid>
  </Box>
);

export const EventTable = ({
  events,
  expandedEvents,
  eventMarkets,
  onSort,
  sortColumn,
  sortDirection,
  getCategoryColor,
  onEventClick,
  onToggleEvent,
}: EventTableProps) => {
  const isMobile = useBreakpointValue({ base: true, lg: false });

  const handleEventClick = (event: MarketEvent) => {
    onEventClick?.(event);
  };

  if (isMobile) {
    return (
      <VStack align="stretch" gap={3}>
        {events.map((event) => (
          <MobileEventCard
            key={event.event_id}
            event={event}
            getCategoryColor={getCategoryColor}
            onEventClick={handleEventClick}
          />
        ))}
      </VStack>
    );
  }

  return (
    <Box overflowX="auto" bg="gray.950/30" border="1px solid" borderColor="gray.950/60" borderRadius="20px">
      <Table.Root size="sm" minW="800px" bg="black" style={{ tableLayout: 'fixed' }}>
        <Table.Header>
          <Table.Row bg="gray.950/30" border="1px solid" borderColor="gray.950/60">
            <Table.ColumnHeader bg="gray.950/30" border="1px solid" borderColor="gray.950/60" borderTopLeftRadius="20px" p={4} style={{ width: '35%' }}>
              <Text>Event</Text>
            </Table.ColumnHeader>
            <Table.ColumnHeader bg="gray.950/30" border="1px solid" borderColor="gray.950/60" p={4} style={{ width: '15%' }}>Platform</Table.ColumnHeader>
            <Table.ColumnHeader bg="gray.950/30" border="1px solid" borderColor="gray.950/60" p={4} style={{ width: '15%' }}>Category</Table.ColumnHeader>
            <Table.ColumnHeader
              bg={sortColumn === "total_volume_24h" ? "colorPalette.500/10" : "gray.950/30"}
              border="1px solid"
              borderColor="gray.950/60"
              cursor="pointer"
              onClick={(e) => {
                e.stopPropagation();
                onSort("total_volume_24h");
              }}
              color={sortColumn === "total_volume_24h" ? "colorPalette.500" : "inherit"}
              _hover={{ bg: "bg.subtle", cursor: "pointer" }}
              p={4}
              style={{ width: '15%', cursor: 'pointer', pointerEvents: 'auto' }}
            >
              <HStack gap={2} cursor="pointer" style={{ pointerEvents: 'none' }}>
                <Text color={sortColumn === "total_volume_24h" ? "colorPalette.500" : "inherit"} style={{ pointerEvents: 'none' }}>Vol 24h</Text>
                {getSortIcon("total_volume_24h", sortColumn, sortDirection)}
              </HStack>
            </Table.ColumnHeader>
            <Table.ColumnHeader
              bg={sortColumn === "end_date" ? "colorPalette.500/10" : "gray.950/30"}
              border="1px solid"
              borderColor="gray.950/60"
              cursor="pointer"
              onClick={(e) => {
                e.stopPropagation();
                onSort("end_date");
              }}
              color={sortColumn === "end_date" ? "colorPalette.500" : "inherit"}
              _hover={{ bg: "bg.subtle" }}
              p={4}
              style={{ width: '15%' }}
            >
              <HStack gap={2}>
                <Text color={sortColumn === "end_date" ? "colorPalette.500" : "inherit"}>End Date</Text>
                {getSortIcon("end_date", sortColumn, sortDirection)}
              </HStack>
            </Table.ColumnHeader>
            <Table.ColumnHeader bg="gray.950/30" border="1px solid" borderColor="gray.950/60" borderTopRightRadius="20px" p={4} style={{ width: '5%' }}></Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {events.map((event, index) => {
            const isExpanded = expandedEvents.has(event.event_id);
            const isLastEvent = index === events.length - 1;
            const markets = eventMarkets[event.event_id] || [];

            return (
              <React.Fragment key={event.event_id}>
                <Table.Row
                  bg="black"
                  _hover={{
                    bg: "teal.500/10",
                    borderLeftColor: "teal.500",
                    borderRightColor: "teal.500",
                    transform: "translateY(-1px)",
                    boxShadow: "0 4px 12px teal.500/20"
                  }}
                  borderBottomRadius={isLastEvent && !isExpanded ? "20px" : "0"}
                  style={{ height: "60px" }}
                  transition="all 0.2s ease"
                  border="2px solid"
                  borderColor="transparent"
                  borderBottom={isLastEvent && !isExpanded ? "none" : "1px solid"}
                  borderBottomColor="gray.400"
                  cursor="pointer"
                  onClick={() => onToggleEvent?.(event.event_id)}
                >
                  <Table.Cell
                    px={2}
                    py={3}
                    borderBottomLeftRadius={isLastEvent && !isExpanded ? "20px" : "0"}
                  >
                    <HStack gap={3}>
                      <EventIcon event={event} size="32px" />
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
                          {event.title}
                        </Text>
                      </Box>
                    </HStack>
                  </Table.Cell>
                  <Table.Cell px={2} py={3}>
                    <PlatformLogo platform={event.platform} />
                  </Table.Cell>
                  <Table.Cell px={2} py={3}>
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
                  <Table.Cell px={2} py={3}>
                    <Text fontSize="sm" fontWeight="500" color="gray.300">
                      {formatCompactCurrency(event.total_volume_24h)}
                    </Text>
                  </Table.Cell>
                  <Table.Cell px={2} py={3}>
                    <Text fontSize="sm" color="gray.300" className="coconat-regular-text">
                      {new Date(event.endDate || event.end_date).toLocaleDateString()}
                    </Text>
                  </Table.Cell>
                  <Table.Cell
                    borderBottomRightRadius={isLastEvent && !isExpanded ? "20px" : "0"}
                    px={2}
                    py={3}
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
                  <ExpandedMarketRow markets={markets} isLastEvent={isLastEvent} />
                )}
              </React.Fragment>
            );
          })}
        </Table.Body>
      </Table.Root>
    </Box>
  );
};