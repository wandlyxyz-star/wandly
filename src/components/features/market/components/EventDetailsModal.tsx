import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  DialogRoot,
  DialogBackdrop,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogCloseTrigger,
  Text,
  VStack,
  Separator,
  Box,
  HStack,
  Badge,
  IconButton,
  Image,
  Grid,
  Stack,
} from "@chakra-ui/react";
import { X, Calendar, ExternalLink, DollarSign, TrendingUp, Users, MessageCircle } from "lucide-react";
import { getCategoryColor } from "@/utils/colors";
import { getCategoryName } from "@/utils/categoryUtils";
import type { Market, MarketEvent } from "../types";

dynamic(() => import("./modal").then(mod => ({ default: mod.EventHeader })));
dynamic(() => import("./modal").then(mod => ({ default: mod.EventDescription })));
dynamic(() => import("./modal").then(mod => ({ default: mod.EventOutcomes })));
dynamic(() => import("./modal").then(mod => ({ default: mod.EventStats })));
dynamic(() => import("./modal").then(mod => ({ default: mod.EventActions })));

interface Event {
  event_id: string;
  title: string;
  slug: string;
  category: string;
  subcategory?: string | null;
  active: boolean;
  closed: boolean;
  featured: boolean;
  volume: number;
  liquidity: number;
  comment_count: number;
  start_date: string;
  end_date: string;
  created_at: string;
  updated_at: string;
  full_event_json: {
    id: string;
    icon?: string;
    image?: string;
    description?: string;
    volume24hr?: number;
    outcomes?: Array<{
      id: string;
      title: string;
      price: number;
      outcome: string;
      resolved?: boolean;
      payoutNumerator?: number;
      payoutDenominator?: number;
    }>;
    resolvedOutcome?: string;
    [key: string]: unknown;
  };
  last_fetched_at: string;
}

interface MarketData {
  market_id: string;
  question: string;
  outcomes: string; // JSON string like "[\"Braves\", \"Phillies\"]"
  outcome_prices: string; // JSON string like "[\"0.64\", \"0.36\"]"
  closed: boolean;
  active: boolean;
}

interface Trader {
  id: string;
  address: string;
  nickname?: string;
  avatar?: string;
  total_volume: number;
  total_profit: number;
  positions: Array<{
    outcome: string;
    shares: number;
    avg_price: number;
    current_value: number;
  }>;
}

interface EventDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Market | MarketEvent | null;
}

const getCategoryEmoji = (event: Event | MarketEvent) => {
  const category = (event as MarketEvent).normalized_category || event.category;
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

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatDateTime = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusColor = (event: Event) => {
  if (event.closed) return "red";
  if (event.active) return "green";
  return "yellow";
};

const getStatusText = (event: Event) => {
  if (event.closed) return "Closed";
  if (event.active) return "Active";
  return "Inactive";
};

const getEventJsonNumber = (event: Event, key: string): number | null => {
  if (event.full_event_json &&
      typeof event.full_event_json === 'object' &&
      key in event.full_event_json) {
    const value = (event.full_event_json as Record<string, unknown>)[key];
    return typeof value === 'number' ? value : null;
  }
  return null;
};

const renderDescriptionWithLinks = (description: string) => {
  // Regular expression to match URLs
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = description.split(urlRegex);

  return parts.map((part, index) => {
    if (urlRegex.test(part)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: "colorPalette.500",
            textDecoration: "underline",
            display: "inline"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "colorPalette.400";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "colorPalette.500";
          }}
        >
          {part}
        </a>
      );
    }
    return (
      <span key={index} style={{ display: "inline" }}>
        {part}
      </span>
    );
  });
};

export const EventDetailsModal = ({
  isOpen,
  onClose,
  event,
}: EventDetailsModalProps) => {
  // Convert Market to Event format for compatibility
  const eventData: Event | null = event ? {
    event_id: 'event_id' in event ? event.event_id : event.market_id,
    title: 'title' in event ? event.title : (event.market_title || event.event_title),
    slug: 'slug' in event ? event.slug : (event.market_url?.split('/').pop() || ''),
    category: event.category || 'General',
    subcategory: null,
    active: new Date(event.end_date) > new Date(),
    closed: new Date(event.end_date) <= new Date(),
    featured: false,
    volume: 'total_volume_24h' in event ? event.total_volume_24h : (event.volume_24h || 0),
    liquidity: 'total_liquidity' in event ? event.total_liquidity : (event.liquidity || 0),
    comment_count: 0,
    start_date: event.start_date,
    end_date: event.end_date,
    created_at: 'last_fetched_at' in event ? event.last_fetched_at : event.last_updated,
    updated_at: 'last_fetched_at' in event ? event.last_fetched_at : event.last_updated,
    full_event_json: {
      id: 'event_id' in event ? event.event_id : event.market_id,
      image: event.image_url ?? undefined,
      volume24hr: 'total_volume_24h' in event ? event.total_volume_24h : (event.volume_24h || 0)
    },
    last_fetched_at: 'last_fetched_at' in event ? event.last_fetched_at : event.last_updated
  } : null;

  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'technical' | 'holders'>('technical');
  const [traders, setTraders] = useState<Trader[]>([]);
  const [loadingTraders, setLoadingTraders] = useState(false);

  // Get market data from event data (events already contain market information)
  useEffect(() => {
    const getMarketDataFromEvent = () => {
      if (!event || !eventData?.closed) {
        setMarketData(null);
        return;
      }

      // Check if the event has market data in full_event_json
      const eventJsonData = eventData?.full_event_json;
      if (eventJsonData && typeof eventJsonData === 'object') {
        // Look for markets data in the event object structure
        const markets = (eventJsonData as { markets?: Array<{ id: string; outcomes?: string; outcomePrices?: string; closed?: boolean; active?: boolean; question?: string }> }).markets;
        if (markets && Array.isArray(markets) && markets.length > 0) {
          const market = markets[0]; // Take the first market
          if (market.outcomes && market.outcomePrices) {
            setMarketData({
              market_id: market.id.toString(),
              question: market.question || eventData?.title || '',
              outcomes: market.outcomes,
              outcome_prices: market.outcomePrices,
              closed: market.closed || eventData?.closed || false,
              active: market.active || eventData?.active || false
            });
          }
        }
      }
    };

    if (isOpen) {
      getMarketDataFromEvent();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, isOpen]);

  // Fetch traders data when Top Holders tab is activated
  useEffect(() => {
    const fetchTraders = async () => {
      if (!activeTab || activeTab !== 'holders' || !marketData?.market_id) return;

      setLoadingTraders(true);
      try {
        const response = await fetch(`/api/traders?market_id=${marketData.market_id}&limit=10`);
        if (response.ok) {
          const data = await response.json();
          setTraders(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        setTraders([]);
      } finally {
        setLoadingTraders(false);
      }
    };

    fetchTraders();
  }, [activeTab, marketData?.market_id]);

  if (!eventData) return null;

  return (
    <DialogRoot
      open={isOpen}
      onOpenChange={(e) => e.open || onClose()}
      size="xl"
    >
      <DialogBackdrop bg="rgba(0, 0, 0, 0.8)" backdropFilter="blur(4px)" />
      <DialogContent
        bg="gray.950/30"
        backdropFilter="blur(20px)"
        border="none"
        borderRadius="20px"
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
        position="fixed"
        top="50%"
        left="50%"
        transform="translate(-50%, -50%)"
        w="90vw"
        h="90vh"
        maxW="90vw"
        maxH="90vh"
        overflow="auto"
        mx={0}
        my={0}
        zIndex={1500}
      >
        <DialogHeader pb={4} borderBottom="1px solid" borderColor="border.subtle">
          <Stack
            direction={{ base: "column", md: "row" }}
            w="full"
            gap={4}
            align={{ base: "stretch", md: "center" }}
          >
            <HStack gap={6} flex={1} minW={0}>
              {eventData.full_event_json?.image ? (
                <Box
                  w="80px"
                  h="80px"
                  flexShrink={0}
                  borderRadius="8px"
                  overflow="hidden"
                  bg="bg.subtle"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Image
                    src={eventData.full_event_json.image}
                    alt={eventData.title}
                    w="full"
                    h="full"
                    objectFit="cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = `<span style="font-size: 20px;">${getCategoryEmoji(eventData)}</span>`;
                      }
                    }}
                  />
                </Box>
              ) : (
                <Box
                  bg="bg.subtle"
                  borderRadius="8px"
                  w="80px"
                  h="80px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  flexShrink={0}
                >
                  <Text fontSize="xl">{getCategoryEmoji(eventData)}</Text>
                </Box>
              )}
              <VStack align="start" flex={1} minW={0} gap={3}>
                <HStack gap={3} flexWrap="wrap" align="center">
                  <Badge
                    colorPalette={getStatusColor(eventData)}
                    variant="solid"
                    fontSize="xs"
                    px={2}
                    py={1}
                  >
                    {getStatusText(eventData)}
                  </Badge>

                  {eventData.end_date && (
                    <HStack gap={1}>
                      <Calendar size={12} color="fg.muted" />
                      <Text fontSize="xs" color="fg.muted">
                        Resolves: {formatDate(eventData.end_date)}
                      </Text>
                    </HStack>
                  )}

                  {eventData.featured && (
                    <Badge
                      colorPalette="yellow"
                      variant="solid"
                      fontSize="xs"
                      px={2}
                      py={1}
                    >
                      ⭐ Featured
                    </Badge>
                  )}
                </HStack>

                <Text
                  fontSize="xl"
                  fontWeight="700"
                  color="fg"
                  lineHeight="1.2"
                >
                  {eventData.title}
                </Text>

                <HStack gap={2} flexWrap="wrap">
                  <Badge
                    fontSize="xs"
                    px={3}
                    py={1}
                    borderRadius="full"
                    flexShrink={0}
                    bg={`${getCategoryColor(getCategoryName(eventData))}.300/15`}
                    borderColor={`${getCategoryColor(getCategoryName(eventData))}.300`}
                    color={`${getCategoryColor(getCategoryName(eventData))}.300`}
                    border="1px solid"
                  >
                    {getCategoryName(eventData)}
                  </Badge>
                  {eventData.subcategory && (
                    <Badge
                      fontSize="xs"
                      px={3}
                      py={1}
                      borderRadius="full"
                      flexShrink={0}
                      bg={`${getCategoryColor(eventData.subcategory)}.300/15`}
                      borderColor={`${getCategoryColor(eventData.subcategory)}.300`}
                      color={`${getCategoryColor(eventData.subcategory)}.300`}
                      border="1px solid"
                    >
                      {eventData.subcategory}
                    </Badge>
                  )}
                </HStack>
              </VStack>
            </HStack>

            <Box
              flexShrink={0}
              w={{ base: "full", md: "auto" }}
              display="flex"
              justifyContent={{ base: "center", md: "flex-end" }}
              mr={{ base: 0, md: 12 }}
            >
              <IconButton
                variant="solid"
                colorPalette="purple"
                size="sm"
                px={3}
                w={{ base: "full", md: "auto" }}
                onClick={() =>
                  window.open(
                    `https://polymarket.com/event/${eventData.slug}?via=wandly`,
                    "_blank"
                  )
                }
              >
                <HStack gap={2}>
                  <ExternalLink size={14} />
                  <Text fontSize="xs">See on Market</Text>
                </HStack>
              </IconButton>
            </Box>
          </Stack>
        </DialogHeader>

        <DialogCloseTrigger asChild>
          <IconButton
            variant="ghost"
            size="sm"
            color="fg.muted"
            _hover={{ color: "colorPalette.500" }}
            position="absolute"
            top="4"
            right="4"
            zIndex={15}
          >
            <X size={16} />
          </IconButton>
        </DialogCloseTrigger>

        <DialogBody pb={6} pt={6}>
          <VStack align="stretch" gap={6}>
            {/* Description & Outcomes - Desktop Row Layout */}
            <Grid
              templateColumns={{
                base: "1fr",
                lg: "1fr 1fr",
              }}
              gap={8}
            >
              {/* Description */}
              <Box>
                <Text fontSize="lg" fontWeight="600" mb={4}>
                  Description
                </Text>
                {eventData.full_event_json?.description ? (
                  <Box
                    color="fg"
                    lineHeight="1.6"
                    fontSize="sm"
                    h={isDescriptionExpanded ? "auto" : "160px"}
                    position="relative"
                    display="flex"
                    flexDirection="column"
                    transition="height 0.3s ease"
                  >
                    <Box
                      flex={1}
                      overflow="hidden"
                      position="relative"
                    >
                      <Box h="full" pr={2}>
                        {renderDescriptionWithLinks(eventData.full_event_json.description)}
                      </Box>
                      {!isDescriptionExpanded && (
                        <Box
                          position="absolute"
                          bottom="0"
                          left="0"
                          right="0"
                          h="40px"
                          background="linear-gradient(to top, var(--colors-bg-canvas) 0%, color-mix(in srgb, var(--colors-bg-canvas) 80%, transparent) 50%, transparent 100%)"
                          pointerEvents="none"
                        />
                      )}
                    </Box>
                    <Text
                      fontSize="sm"
                      color="colorPalette.500"
                      cursor="pointer"
                      _hover={{ color: "colorPalette.400" }}
                      mt={2}
                      fontWeight="500"
                      onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                      flexShrink={0}
                    >
                      {isDescriptionExpanded ? "Show less" : "Read more"}
                    </Text>
                  </Box>
                ) : (
                  <Box h="160px" display="flex" alignItems="center">
                    <Text color="fg.muted" fontStyle="italic" fontSize="sm">
                      No description available for this market.
                    </Text>
                  </Box>
                )}
              </Box>

              {/* Market Outcomes & Probabilities */}
              <Box>
                <Text fontSize="lg" fontWeight="600" mb={4}>
                  Market Outcomes
                </Text>

                {eventData.closed && marketData?.outcomes ? (
                  /* Final Results from Market API */
                  <>
                    <Box mb={4}>
                      {(() => {
                        try {
                          const outcomes = JSON.parse(marketData.outcomes);
                          const prices = JSON.parse(marketData.outcome_prices);

                          // Calculate proportional widths, ensuring minimum visibility
                          const totalWeight = prices.reduce((sum: number, price: string) => sum + parseFloat(price), 0);
                          const minWidth = 15; // Minimum 15% width for visibility

                          const widths = prices.map((price: string) => {
                            const percentage = (parseFloat(price) / totalWeight) * 100;
                            return Math.max(percentage, minWidth);
                          });

                          // Normalize widths to ensure they add up to 100%
                          const totalWidths = widths.reduce((sum: number, width: number) => sum + width, 0);
                          const normalizedWidths = widths.map((width: number) => (width / totalWidths) * 100);

                          return (
                            <HStack gap={2} w="full" h="160px">
                              {outcomes.map((outcome: string, index: number) => {
                                const price = parseFloat(prices[index]);
                                const isWinner = price >= 0.5;
                                const displayPrice = Math.round(price * 100);
                                const width = normalizedWidths[index];

                                // Determine color based on outcome type
                                const getOutcomeColor = () => {
                                  if (!isWinner) return "fg.muted"; // Gray for non-winners

                                  const outcomeText = outcome.toLowerCase();
                                  if (outcomeText === "yes" || outcomeText === "true" || outcomeText === "long") {
                                    return "green.500"; // Green for Yes/True/Long
                                  } else if (outcomeText === "no" || outcomeText === "false" || outcomeText === "short") {
                                    return "red.500"; // Red for No/False/Short
                                  } else {
                                    return "colorPalette.500"; // Purple (platform primary) for other outcomes
                                  }
                                };

                                const outcomeColor = getOutcomeColor();
                                const borderColor = isWinner ? outcomeColor : "fg.muted";

                                return (
                                  <Box
                                    key={`${outcome}-${index}`}
                                    bg="bg.subtle"
                                    p={3}
                                    borderRadius="8px"
                                    border="1px solid"
                                    borderColor={borderColor}
                                    width={`${width}%`}
                                    h="full"
                                    display="flex"
                                    flexDirection="column"
                                    justifyContent="space-between"
                                    position="relative"
                                    overflow="hidden"
                                  >
                                    {/* Winner indicator */}
                                    {isWinner && (
                                      <Box
                                        position="absolute"
                                        top="2"
                                        right="2"
                                        fontSize="lg"
                                      >
                                        🏆
                                      </Box>
                                    )}

                                    {/* Outcome name */}
                                    <VStack align="start" gap={1} flex={1}>
                                      <Text
                                        fontSize="xs"
                                        color="fg.muted"
                                        textTransform="uppercase"
                                        letterSpacing="wider"
                                      >
                                        RESOLVED
                                      </Text>
                                      <Text
                                        fontSize="sm"
                                        fontWeight="600"
                                        color={isWinner ? outcomeColor : "fg"}
                                        lineHeight="1.2"
                                      >
                                        {outcome.toUpperCase()}
                                      </Text>
                                    </VStack>

                                    {/* Results */}
                                    <VStack align="start" gap={1} mt={2}>
                                      <Text
                                        fontSize="xl"
                                        fontWeight="700"
                                        color={isWinner ? outcomeColor : "fg.muted"}
                                        lineHeight="1"
                                      >
                                        {(() => {
                                          if (price >= 0.9999) return '1.0000';
                                          if (price <= 0.0001) return '0.0000';
                                          return price.toFixed(4);
                                        })()}
                                      </Text>
                                      <Text fontSize="xs" color="fg.muted">
                                        {displayPrice}%
                                      </Text>
                                      <Text
                                        fontSize="xs"
                                        fontWeight="600"
                                        color={isWinner ? outcomeColor : "fg.muted"}
                                        textTransform="uppercase"
                                      >
                                        {isWinner ? "WINNER" : "RESOLVED"}
                                      </Text>
                                    </VStack>
                                  </Box>
                                );
                              })}
                            </HStack>
                          );
                        } catch (error) {
                          return <Text color="red.500">Error loading market results</Text>;
                        }
                      })()}
                    </Box>
                  </>
                ) : eventData.closed && eventData.full_event_json?.outcomes ? (
                  /* Final Results for Closed Events */
                  <>
                    <VStack gap={3} mb={4}>
                      {eventData.full_event_json.outcomes.map((outcome, index) => {
                        const isWinner = outcome.resolved ||
                          (eventData.full_event_json?.resolvedOutcome === outcome.outcome) ||
                          (outcome.payoutNumerator && outcome.payoutNumerator > 0);

                        const finalPrice = outcome.payoutNumerator && outcome.payoutDenominator
                          ? (outcome.payoutNumerator / outcome.payoutDenominator) * 100
                          : outcome.price * 100;

                        return (
                          <Box
                            key={outcome.id || index}
                            bg="bg.subtle"
                            p={4}
                            borderRadius="8px"
                            border="1px solid"
                            borderColor={isWinner ? "green.500" : "fg.muted"}
                            w="full"
                          >
                            <HStack justify="space-between" w="full" mb={2}>
                              <HStack gap={2}>
                                <Text fontSize="sm" fontWeight="600" color={isWinner ? "green.500" : "fg"}>
                                  {outcome.title || outcome.outcome.toUpperCase()}
                                </Text>
                                {isWinner && (
                                  <Text fontSize="lg">🏆</Text>
                                )}
                              </HStack>
                              <Text fontSize="xs" color="fg.muted">
                                RESOLVED
                              </Text>
                            </HStack>

                            <HStack justify="space-between" align="center">
                              <VStack align="start" gap={1}>
                                <Text fontSize="2xl" fontWeight="700" color={isWinner ? "green.500" : "fg.muted"}>
                                  {finalPrice.toFixed(0)}¢
                                </Text>
                                <Text fontSize="xs" color="fg.muted">
                                  Final Price
                                </Text>
                              </VStack>

                              <VStack align="end" gap={1}>
                                <Text fontSize="sm" fontWeight="600" color={isWinner ? "green.500" : "fg.muted"}>
                                  {isWinner ? "WINNER" : "RESOLVED"}
                                </Text>
                                <Text fontSize="xs" color="fg.muted">
                                  {finalPrice.toFixed(1)}% probability
                                </Text>
                              </VStack>
                            </HStack>
                          </Box>
                        );
                      })}
                    </VStack>

                    <Box
                      bg="bg.subtle"
                      p={4}
                      borderRadius="8px"
                      border="1px solid"
                      borderColor="green.500"
                    >
                      <HStack gap={2} mb={2}>
                        <Text fontSize="sm" fontWeight="600" color="green.500">
                          ✅ Market Resolved
                        </Text>
                      </HStack>
                      <Text fontSize="sm" color="fg">
                        This market has been officially resolved. Winners can claim their payouts on the platform.
                      </Text>
                    </Box>
                  </>
                ) : (
                  /* Live/Simulated data for Active Events */
                  <>
                    <Grid templateColumns="repeat(2, 1fr)" gap={3} mb={4}>
                      <Box
                        bg="bg.subtle"
                        p={4}
                        borderRadius="8px"
                        border="1px solid"
                        borderColor="green.500"
                      >
                        <VStack align="start" gap={2}>
                          <HStack justify="space-between" w="full">
                            <Text fontSize="sm" fontWeight="600" color="green.500">
                              YES
                            </Text>
                            <Text fontSize="xs" color="fg.muted">
                              {eventData.active
                                ? "ACTIVE"
                                : eventData.closed
                                ? "RESOLVED"
                                : "INACTIVE"}
                            </Text>
                          </HStack>
                          <Text fontSize="2xl" fontWeight="700" color="green.500">
                            {eventData.liquidity > 0
                              ? `${Math.floor(Math.random() * 40 + 30)}¢`
                              : "--¢"}
                          </Text>
                          <Text fontSize="xs" color="fg.muted">
                            {eventData.liquidity > 0
                              ? `${Math.floor(
                                  Math.random() * 40 + 30
                                )}% implied probability`
                              : "No active trading"}
                          </Text>
                        </VStack>
                      </Box>

                      <Box
                        bg="bg.subtle"
                        p={4}
                        borderRadius="8px"
                        border="1px solid"
                        borderColor="red.500"
                      >
                        <VStack align="start" gap={2}>
                          <HStack justify="space-between" w="full">
                            <Text fontSize="sm" fontWeight="600" color="red.500">
                              NO
                            </Text>
                            <Text fontSize="xs" color="fg.muted">
                              {eventData.active
                                ? "ACTIVE"
                                : eventData.closed
                                ? "RESOLVED"
                                : "INACTIVE"}
                            </Text>
                          </HStack>
                          <Text fontSize="2xl" fontWeight="700" color="red.500">
                            {eventData.liquidity > 0
                              ? `${Math.floor(Math.random() * 40 + 30)}¢`
                              : "--¢"}
                          </Text>
                          <Text fontSize="xs" color="fg.muted">
                            {eventData.liquidity > 0
                              ? `${Math.floor(
                                  Math.random() * 40 + 30
                                )}% implied probability`
                              : "No active trading"}
                          </Text>
                        </VStack>
                      </Box>
                    </Grid>

                    {eventData.closed && (
                      <Box
                        bg="bg.subtle"
                        p={4}
                        borderRadius="8px"
                        border="1px solid"
                        borderColor="yellow.500"
                      >
                        <HStack gap={2} mb={2}>
                          <Text fontSize="sm" fontWeight="600" color="yellow.500">
                            🏆 Final Result
                          </Text>
                        </HStack>
                        <Text fontSize="sm" color="fg">
                          This market has been resolved. Check the platform for the
                          official outcome.
                        </Text>
                      </Box>
                    )}
                  </>
                )}
              </Box>
            </Grid>

            <Separator borderColor="border.subtle" />

            {/* Market Statistics */}
            <Box>
              <Grid
                templateColumns={{
                  base: "1fr",
                  md: "repeat(2, 1fr)",
                  lg: "repeat(4, 1fr)",
                }}
                gap={4}
              >
                <Box bg="bg.subtle" p={4} borderRadius="8px">
                  <HStack gap={2} mb={2}>
                    <DollarSign size={16} color="green.500" />
                    <Text fontSize="sm" color="fg.muted" fontWeight="500">
                      Total Volume
                    </Text>
                  </HStack>
                  <Text fontSize="xl" fontWeight="700" color="green.500">
                    {formatCompactCurrency(eventData.volume)}
                  </Text>
                </Box>

                <Box bg="bg.subtle" p={4} borderRadius="8px">
                  <HStack gap={2} mb={2}>
                    <TrendingUp size={16} color="yellow.500" />
                    <Text fontSize="sm" color="fg.muted" fontWeight="500">
                      24h Volume
                    </Text>
                  </HStack>
                  <Text fontSize="xl" fontWeight="700" color="yellow.500">
                    {formatCompactCurrency(
                      eventData.full_event_json?.volume24hr || 0
                    )}
                  </Text>
                </Box>

                <Box bg="bg.subtle" p={4} borderRadius="8px">
                  <HStack gap={2} mb={2}>
                    <Users size={16} color="colorPalette.500" />
                    <Text fontSize="sm" color="fg.muted" fontWeight="500">
                      Liquidity
                    </Text>
                  </HStack>
                  <Text fontSize="xl" fontWeight="700" color="colorPalette.500">
                    {formatCompactCurrency(eventData.liquidity)}
                  </Text>
                </Box>
                <Box bg="bg.subtle" p={4} borderRadius="8px">
                  <HStack gap={2} mb={2}>
                    <MessageCircle size={16} color="fg.muted" />
                    <Text fontSize="sm" color="fg.muted" fontWeight="500">
                      Comments
                    </Text>
                  </HStack>
                  <Text fontSize="xl" fontWeight="700" color="fg">
                    {eventData.comment_count.toLocaleString()}
                  </Text>
                </Box>
              </Grid>
            </Box>

            <Separator borderColor="border.subtle" />

            {/* Tab Navigation */}
            <Box>
              <HStack gap={2} mb={6}>
                <Box
                  as="button"
                  px={4}
                  py={2}
                  borderRadius="8px"
                  bg={activeTab === 'technical' ? "colorPalette.500" : "bg.subtle"}
                  color={activeTab === 'technical' ? "fg" : "fg.muted"}
                  fontWeight="500"
                  fontSize="sm"
                  cursor="pointer"
                  _hover={{
                    bg: activeTab === 'technical' ? "colorPalette.600" : "bg.subtle",
                    color: activeTab === 'technical' ? "fg" : "fg"
                  }}
                  transition="all 0.2s"
                  onClick={() => setActiveTab('technical')}
                >
                  Technical Details
                </Box>
                <Box
                  as="button"
                  px={4}
                  py={2}
                  borderRadius="8px"
                  bg={activeTab === 'holders' ? "colorPalette.500" : "bg.subtle"}
                  color={activeTab === 'holders' ? "fg" : "fg.muted"}
                  fontWeight="500"
                  fontSize="sm"
                  cursor="pointer"
                  _hover={{
                    bg: activeTab === 'holders' ? "colorPalette.600" : "bg.subtle",
                    color: activeTab === 'holders' ? "fg" : "fg"
                  }}
                  transition="all 0.2s"
                  onClick={() => setActiveTab('holders')}
                >
                  Top Holders
                </Box>
              </HStack>

              {/* Tab Content */}
              {activeTab === 'technical' ? (
                <Box>
                  <Text fontSize="lg" fontWeight="600" mb={6}>
                    Technical Details
                  </Text>

                  <Grid templateColumns="repeat(2, 1fr)" gap={8}>
                    {/* Identifiers & URLs */}
                    <Box>
                      <Text fontSize="sm" color="fg.muted" mb={4} fontWeight="600">
                        Identifiers & Sources
                      </Text>
                      <VStack align="start" gap={3}>
                        <HStack justify="space-between" w="full">
                          <Text fontSize="xs" color="fg.muted">
                            Event ID:
                          </Text>
                          <Text fontSize="xs" color="colorPalette.500" fontWeight="500">
                            {eventData.event_id}
                          </Text>
                        </HStack>

                        {marketData?.market_id && (
                          <HStack justify="space-between" w="full">
                            <Text fontSize="xs" color="fg.muted">
                              Market ID:
                            </Text>
                            <Text fontSize="xs" color="green.500" fontWeight="500">
                              {marketData.market_id}
                            </Text>
                          </HStack>
                        )}

                        <HStack justify="space-between" w="full">
                          <Text fontSize="xs" color="fg.muted">
                            Slug:
                          </Text>
                          <Text fontSize="xs" color="fg" fontWeight="500" maxW="60%" textAlign="right">
                            {eventData.slug}
                          </Text>
                        </HStack>

                        {eventData.full_event_json && typeof eventData.full_event_json === 'object' && 'conditionId' in eventData.full_event_json && typeof eventData.full_event_json.conditionId === 'string' && (
                          <HStack justify="space-between" w="full">
                            <Text fontSize="xs" color="fg.muted">
                              Condition ID:
                            </Text>
                            <Text fontSize="xs" color="yellow.500" fontWeight="500" maxW="60%" textAlign="right">
                              {eventData.full_event_json.conditionId.slice(0, 10)}...
                            </Text>
                          </HStack>
                        )}

                        {eventData.full_event_json && typeof eventData.full_event_json === 'object' && 'resolutionSource' in eventData.full_event_json && typeof eventData.full_event_json.resolutionSource === 'string' && (
                          <HStack justify="space-between" w="full" align="start">
                            <Text fontSize="xs" color="fg.muted">
                              Resolution Source:
                            </Text>
                            <Box maxW="60%">
                              <a
                                href={eventData.full_event_json.resolutionSource}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  fontSize: "12px",
                                  color: "colorPalette.500",
                                  textDecoration: "underline",
                                  fontWeight: "500"
                                }}
                              >
                                {eventData.full_event_json.resolutionSource.length > 30
                                  ? `${eventData.full_event_json.resolutionSource.slice(0, 30)}...`
                                  : eventData.full_event_json.resolutionSource}
                              </a>
                            </Box>
                          </HStack>
                        )}
                      </VStack>
                    </Box>

                    {/* Market Configuration */}
                    <Box>
                      <Text fontSize="sm" color="fg.muted" mb={4} fontWeight="600">
                        Market Configuration
                      </Text>
                      <VStack align="start" gap={3}>
                        <HStack justify="space-between" w="full">
                          <Text fontSize="xs" color="fg.muted">
                            Market Type:
                          </Text>
                          <Text fontSize="xs" color="fg" fontWeight="500">
                            {(eventData.full_event_json && typeof eventData.full_event_json === 'object' && 'marketType' in eventData.full_event_json && typeof eventData.full_event_json.marketType === 'string') ? eventData.full_event_json.marketType : "Binary"}
                          </Text>
                        </HStack>

                        <HStack justify="space-between" w="full">
                          <Text fontSize="xs" color="fg.muted">
                            Featured:
                          </Text>
                          <Badge
                            colorPalette={eventData.featured ? "yellow" : "gray"}
                            variant="solid"
                            size="xs"
                          >
                            {eventData.featured ? "Yes" : "No"}
                          </Badge>
                        </HStack>

                        <HStack justify="space-between" w="full">
                          <Text fontSize="xs" color="fg.muted">
                            Restricted:
                          </Text>
                          <Badge
                            colorPalette={(eventData.full_event_json && typeof eventData.full_event_json === 'object' && 'restricted' in eventData.full_event_json && eventData.full_event_json.restricted) ? "red" : "green"}
                            variant="solid"
                            size="xs"
                          >
                            {(eventData.full_event_json && typeof eventData.full_event_json === 'object' && 'restricted' in eventData.full_event_json && eventData.full_event_json.restricted) ? "Yes" : "No"}
                          </Badge>
                        </HStack>

                        {eventData.full_event_json && typeof eventData.full_event_json === 'object' && 'fee' in eventData.full_event_json && typeof eventData.full_event_json.fee === 'string' && (
                          <HStack justify="space-between" w="full">
                            <Text fontSize="xs" color="fg.muted">
                              Fee:
                            </Text>
                            <Text fontSize="xs" color="yellow.500" fontWeight="500">
                              {(parseFloat(eventData.full_event_json.fee) / 1e18 * 100).toFixed(2)}%
                            </Text>
                          </HStack>
                        )}

                        {eventData.full_event_json && typeof eventData.full_event_json === 'object' && 'spread' in eventData.full_event_json && typeof eventData.full_event_json.spread === 'number' && (
                          <HStack justify="space-between" w="full">
                            <Text fontSize="xs" color="fg.muted">
                              Spread:
                            </Text>
                            <Text fontSize="xs" color="colorPalette.500" fontWeight="500">
                              {eventData.full_event_json.spread}
                            </Text>
                          </HStack>
                        )}
                      </VStack>
                    </Box>

                    {/* Dates & Timeline */}
                    <Box>
                      <Text fontSize="sm" color="fg.muted" mb={4} fontWeight="600">
                        Timeline
                      </Text>
                      <VStack align="start" gap={3}>
                        <HStack justify="space-between" w="full">
                          <Text fontSize="xs" color="fg.muted">
                            Created:
                          </Text>
                          <Text fontSize="xs" color="fg.muted" fontWeight="500">
                            {formatDateTime(eventData.created_at)}
                          </Text>
                        </HStack>

                        <HStack justify="space-between" w="full">
                          <Text fontSize="xs" color="fg.muted">
                            Start Date:
                          </Text>
                          <Text fontSize="xs" color="fg" fontWeight="500">
                            {formatDateTime(eventData.start_date)}
                          </Text>
                        </HStack>

                        <HStack justify="space-between" w="full">
                          <Text fontSize="xs" color="fg.muted">
                            End Date:
                          </Text>
                          <Text fontSize="xs" color="fg" fontWeight="500">
                            {formatDateTime(eventData.end_date)}
                          </Text>
                        </HStack>

                        {eventData.full_event_json && typeof eventData.full_event_json === 'object' && 'closedTime' in eventData.full_event_json && typeof eventData.full_event_json.closedTime === 'string' && (
                          <HStack justify="space-between" w="full">
                            <Text fontSize="xs" color="fg.muted">
                              Closed:
                            </Text>
                            <Text fontSize="xs" color="red.500" fontWeight="500">
                              {formatDateTime(eventData.full_event_json.closedTime)}
                            </Text>
                          </HStack>
                        )}

                        <HStack justify="space-between" w="full">
                          <Text fontSize="xs" color="fg.muted">
                            Last Updated:
                          </Text>
                          <Text fontSize="xs" color="fg.muted" fontWeight="500">
                            {formatDateTime(eventData.updated_at)}
                          </Text>
                        </HStack>
                      </VStack>
                    </Box>

                    {/* Financial Data */}
                    <Box>
                      <Text fontSize="sm" color="fg.muted" mb={4} fontWeight="600">
                        Financial Metrics
                      </Text>
                      <VStack align="start" gap={3}>
                        {getEventJsonNumber(eventData, 'volume1wk') !== null && (
                          <HStack justify="space-between" w="full">
                            <Text fontSize="xs" color="fg.muted">
                              Volume (1 Week):
                            </Text>
                            <Text fontSize="xs" color="green.500" fontWeight="500">
                              {formatCompactCurrency(getEventJsonNumber(eventData, 'volume1wk') || 0)}
                            </Text>
                          </HStack>
                        )}

                        {getEventJsonNumber(eventData, 'volume1mo') !== null && (
                          <HStack justify="space-between" w="full">
                            <Text fontSize="xs" color="fg.muted">
                              Volume (1 Month):
                            </Text>
                            <Text fontSize="xs" color="green.500" fontWeight="500">
                              {formatCompactCurrency(getEventJsonNumber(eventData, 'volume1mo') || 0)}
                            </Text>
                          </HStack>
                        )}

                        {getEventJsonNumber(eventData, 'volume1yr') !== null && (
                          <HStack justify="space-between" w="full">
                            <Text fontSize="xs" color="fg.muted">
                              Volume (1 Year):
                            </Text>
                            <Text fontSize="xs" color="green.500" fontWeight="500">
                              {formatCompactCurrency(getEventJsonNumber(eventData, 'volume1yr') || 0)}
                            </Text>
                          </HStack>
                        )}

                        {getEventJsonNumber(eventData, 'liquidityAmm') !== null && (
                          <HStack justify="space-between" w="full">
                            <Text fontSize="xs" color="fg.muted">
                              AMM Liquidity:
                            </Text>
                            <Text fontSize="xs" color="colorPalette.500" fontWeight="500">
                              {formatCompactCurrency(getEventJsonNumber(eventData, 'liquidityAmm') || 0)}
                            </Text>
                          </HStack>
                        )}

                        {getEventJsonNumber(eventData, 'liquidityClob') !== null && (
                          <HStack justify="space-between" w="full">
                            <Text fontSize="xs" color="fg.muted">
                              CLOB Liquidity:
                            </Text>
                            <Text fontSize="xs" color="colorPalette.500" fontWeight="500">
                              {formatCompactCurrency(getEventJsonNumber(eventData, 'liquidityClob') || 0)}
                            </Text>
                          </HStack>
                        )}

                        {getEventJsonNumber(eventData, 'openInterest') !== null && (
                          <HStack justify="space-between" w="full">
                            <Text fontSize="xs" color="fg.muted">
                              Open Interest:
                            </Text>
                            <Text fontSize="xs" color="yellow.500" fontWeight="500">
                              {formatCompactCurrency(getEventJsonNumber(eventData, 'openInterest') || 0)}
                            </Text>
                          </HStack>
                        )}
                      </VStack>
                    </Box>
                  </Grid>
                </Box>
              ) : (
                <Box>
                  <Text fontSize="lg" fontWeight="600" mb={4}>
                    Top Holders
                  </Text>

                  {loadingTraders ? (
                    <Box
                      bg="bg.subtle"
                      p={6}
                      borderRadius="12px"
                      textAlign="center"
                    >
                      <Text color="fg.muted" fontSize="sm">
                        Loading top holders data...
                      </Text>
                    </Box>
                  ) : traders.length > 0 ? (
                    <VStack align="stretch" gap={3}>
                      {traders.map((trader, index) => (
                        <Box
                          key={trader.id}
                          bg="bg.subtle"
                          p={4}
                          borderRadius="8px"
                          border="1px solid"
                          borderColor="border.subtle"
                        >
                          <HStack justify="space-between" align="center" mb={3}>
                            <HStack gap={3}>
                              <Box
                                bg="colorPalette.500"
                                color="fg"
                                w="24px"
                                h="24px"
                                borderRadius="full"
                                display="flex"
                                alignItems="center"
                                justifyContent="center"
                                fontSize="xs"
                                fontWeight="600"
                              >
                                #{index + 1}
                              </Box>
                              <VStack align="start" gap={0}>
                                <Text fontSize="sm" fontWeight="600" color="fg">
                                  {trader.nickname || `${trader.address.slice(0, 6)}...${trader.address.slice(-4)}`}
                                </Text>
                                <Text fontSize="xs" color="fg.muted">
                                  {trader.address.slice(0, 8)}...{trader.address.slice(-6)}
                                </Text>
                              </VStack>
                            </HStack>
                            <VStack align="end" gap={0}>
                              <Text fontSize="sm" fontWeight="600" color="green.500">
                                {formatCompactCurrency(trader.total_volume)}
                              </Text>
                              <Text fontSize="xs" color="fg.muted">
                                Total Volume
                              </Text>
                            </VStack>
                          </HStack>

                          {trader.positions && trader.positions.length > 0 && (
                            <Grid templateColumns="repeat(auto-fit, minmax(120px, 1fr))" gap={2} mt={3}>
                              {trader.positions.map((position, posIndex) => (
                                <Box
                                  key={posIndex}
                                  bg="bg.subtle"
                                  p={2}
                                  borderRadius="6px"
                                  textAlign="center"
                                >
                                  <Text fontSize="xs" fontWeight="600" color="colorPalette.500" mb={1}>
                                    {position.outcome}
                                  </Text>
                                  <Text fontSize="xs" color="fg">
                                    {position.shares.toFixed(2)} shares
                                  </Text>
                                  <Text fontSize="xs" color="fg.muted">
                                    @{position.avg_price.toFixed(3)}
                                  </Text>
                                </Box>
                              ))}
                            </Grid>
                          )}
                        </Box>
                      ))}
                    </VStack>
                  ) : (
                    <Box
                      bg="bg.subtle"
                      p={6}
                      borderRadius="12px"
                      textAlign="center"
                    >
                      <Text color="fg.muted" fontSize="sm">
                        No trader data available for this market.
                      </Text>
                    </Box>
                  )}
                </Box>
              )}
            </Box>

          </VStack>
        </DialogBody>
      </DialogContent>
    </DialogRoot>
  );
};