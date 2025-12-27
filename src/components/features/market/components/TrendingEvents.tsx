import { Box, VStack, HStack, Text, Badge, IconButton, Image } from "@chakra-ui/react";
import { ExternalLink } from "lucide-react";
import type { MarketEvent } from "../types";

interface TrendingEventsProps {
  events: MarketEvent[];
  maxEvents?: number;
  onEventClick?: (event: MarketEvent) => void;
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

const EventIcon = ({ event, size = "24px" }: { event: MarketEvent; size?: string }) => {
  const imageUrl = event.full_event_json?.image || event.full_event_json?.icon;

  if (imageUrl && typeof imageUrl === 'string') {
    return (
      <Box
        w={size}
        h={size}
        flexShrink={0}
        borderRadius="4px"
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
              parent.innerHTML = `<span style="font-size: ${size === "24px" ? "14px" : "16px"};">${getCategoryEmoji(event.category)}</span>`;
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
      borderRadius="4px"
      overflow="hidden"
      bg="black"
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <Text fontSize={size === "24px" ? "14px" : "16px"}>
        {getCategoryEmoji(event.category)}
      </Text>
    </Box>
  );
};

export const TrendingEvents = ({
  events,
  maxEvents = 5,
  onEventClick,
}: TrendingEventsProps) => {
  const displayEvents = events.slice(0, maxEvents);

  const handleEventClick = (event: MarketEvent) => {
    onEventClick?.(event);
  };

  return (
    <Box
      bg="black"
      border="2px solid"
      borderColor="border.subtle"
      borderRadius="12px"
      p={{ base: 4, md: 6 }}
    >
      <HStack gap={2} mb={4} flexWrap={{ base: "wrap", sm: "nowrap" }}>
        <Text fontSize={{ base: "14px", md: "16px" }} fontWeight="600" color="gray.300">
          🔥 Trending Events
        </Text>
        <Badge colorPalette="red" variant="subtle" fontSize="xs">
          24H VOLUME
        </Badge>
      </HStack>
      <VStack align="stretch" gap={3}>
        {displayEvents.map((event) => (
          <HStack
            key={event.event_id}
            justify="space-between"
            p={{ base: 2, md: 3 }}
            bg="black"
            borderRadius="8px"
            _hover={{
              bg: "bg.subtle",
              borderColor: "colorPalette.500",
              transform: "translateY(-1px)",
              boxShadow: "0 4px 12px var(--colors-color-palette-500-alpha)!"
            }}
            transition="all 0.2s ease"
            border="1px solid"
            borderColor="border.subtle"
            cursor="pointer"
            onClick={() => handleEventClick(event)}
          >
            <HStack gap={{ base: 2, md: 3 }} flex={1} minW={0}>
              <EventIcon event={event} size="24px" />
              <Box flex={1} minW={0}>
                <Text
                  fontSize={{ base: "xs", md: "sm" }}
                  fontWeight="500"
                  color="gray.300"
                  className="coconat-regular-text"
                  style={{
                    display: "-webkit-box",
                    WebkitLineClamp: 1,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {event.title}
                </Text>
                <Text fontSize="xs" color="gray.600" className="coconat-regular-text">
                  {formatCompactCurrency(
                    (event.full_event_json?.volume24hr as number) || 0
                  )}{" "}
                  (24h)
                </Text>
              </Box>
            </HStack>
            <IconButton
              variant="ghost"
              size="xs"
              color="gray.600"
              _hover={{ bg: "bg.subtle", color: "colorPalette.500" }}
              borderRadius="8px"
              onClick={(e) => {
                e.stopPropagation();
                window.open(
                  `https://polymarket.com/event/${event.slug}?via=wandly`,
                  "_blank"
                );
              }}
              flexShrink={0}
            >
              <ExternalLink />
            </IconButton>
          </HStack>
        ))}
      </VStack>
    </Box>
  );
};

