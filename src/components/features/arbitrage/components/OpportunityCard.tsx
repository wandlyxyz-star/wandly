import { useState } from "react";
import { Box, HStack, VStack, Text, Stack, Badge, Progress, Icon, Collapsible } from "@chakra-ui/react";
import { TrendingUp, Droplet, ChevronDown, ChevronUp } from "lucide-react";
import { MarketCard } from "./MarketCard";
import type { OpportunityCardProps } from "../types";

export const OpportunityCard = ({ opportunity, index }: OpportunityCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Defensive check for malformed opportunity data
  if (!opportunity?.buy_yes || !opportunity?.buy_no) {
    console.warn('Invalid opportunity data:', opportunity);
    return null;
  }

  const getPlatformColor = (platform: string) => {
    const colors: Record<string, string> = {
      'Polymarket': '#1a56f7',
      'Kalshi': '#00D991',
      'Myriad': '#9333EA',
      'Opinion': '#ed6432',
    };
    return colors[platform] || 'gray.500';
  };

  const buyYesColor = getPlatformColor(opportunity.buy_yes.platform);
  const buyNoColor = getPlatformColor(opportunity.buy_no.platform);

  // Border colors: custom green for YES, custom red for NO
  const yesBorderColor = "#39BE89";
  const noBorderColor = "#D34A5C";

  return (
    <Box
      bg="gray.950/30"
      borderRadius="20px"
      position="relative"
      transition="all 0.2s"
      overflow="hidden"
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
      {/* Content wrapper */}
      <Box p={{ base: 4, md: 6 }}>
        {/* Profit badge */}
        <HStack justify="space-between" align="start" mb={6}>
          <VStack align="start" gap={1}>
            <Text fontSize="lg" color="gray.400" className="coconat-demi">
              Opportunity #{index + 1}
            </Text>
            {opportunity.buy_yes.end_date && (
              <Text fontSize="xs" color="gray.600" className="coconat-regular-text">
                Ends {new Date(opportunity.buy_yes.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </Text>
            )}
          </VStack>
          <Badge
            colorPalette="teal"
            fontSize="lg"
            px={3}
            py={1}
            borderRadius="8px"
            className="coconat-demi"
          >
            <HStack gap={1}>
              <TrendingUp size={18} />
              <Text>{opportunity.financials.profit_percentage.toFixed(2)}% Profit</Text>
            </HStack>
          </Badge>
        </HStack>

      {/* Market cards side by side */}
      <Stack
        direction={{ base: "column", md: "row" }}
        gap={4}
        mb={6}
        align="stretch"
      >
        <MarketCard
          type="yes"
          market={opportunity.buy_yes}
          platformColor={yesBorderColor}
        />

        {/* Plus sign between cards (desktop only) */}
        <Box
          display={{ base: "none", md: "flex" }}
          alignItems="center"
          justifyContent="center"
          minW="40px"
        >
          <Text fontSize="2xl" color="gray.700" fontWeight="bold">
            +
          </Text>
        </Box>

        <MarketCard
          type="no"
          market={opportunity.buy_no}
          platformColor={noBorderColor}
        />
        </Stack>

        {/* Collapsible section for Financials and Metadata */}
        <Collapsible.Root open={isExpanded}>
        <Collapsible.Content>
          <VStack align="stretch" gap={4} mt={6}>
            {/* Financials section */}
            <Box
              bg="gray.900/50"
              border="1px solid"
              borderColor="border.subtle"
              borderRadius="12px"
              p={4}
            >
        <HStack gap={2} mb={3}>
          <Icon color="gray.600">
            <TrendingUp size={16} />
          </Icon>
          <Text fontSize="sm" color="gray.600" className="coconat-demi">
            Financials
          </Text>
        </HStack>

        <VStack align="stretch" gap={2}>
          <HStack justify="space-between">
            <Text fontSize="sm" color="gray.500" className="coconat-regular-text">
              Total Cost
            </Text>
            <Text fontSize="sm" color="gray.300" className="coconat-demi">
              ${opportunity.financials.total_cost.toFixed(2)}
            </Text>
          </HStack>
          <HStack justify="space-between">
            <Text fontSize="sm" color="gray.500" className="coconat-regular-text">
              Guaranteed Payout
            </Text>
            <Text fontSize="sm" color="gray.300" className="coconat-demi">
              ${opportunity.financials.guaranteed_payout.toFixed(2)}
            </Text>
          </HStack>
          <Box h="1px" bg="border.subtle" my={1} />
          <HStack justify="space-between">
            <Text fontSize="md" color="gray.300" className="coconat-demi">
              Profit
            </Text>
            <HStack gap={2}>
              <Text fontSize="md" color="teal.500" className="coconat-demi">
                ${opportunity.financials.profit.toFixed(2)}
              </Text>
              <Badge colorPalette="teal" fontSize="xs" px={2} py={0.5} borderRadius="6px">
                {opportunity.financials.profit_percentage.toFixed(2)}%
              </Badge>
            </HStack>
          </HStack>
        </VStack>
            </Box>

            {/* Metadata section */}
            <VStack align="stretch" gap={3}>
        {/* AI Match confidence */}
        <Box>
          <HStack justify="space-between" mb={2}>
            <HStack gap={2}>
              <Text fontSize="xs" color="gray.600" className="coconat-demi">
                AI Match Confidence
              </Text>
            </HStack>
            <Text fontSize="xs" color="gray.400" className="coconat-demi">
              {(opportunity.metadata.match_confidence * 100).toFixed(0)}%
            </Text>
          </HStack>
          <Progress.Root
            value={opportunity.metadata.match_confidence * 100}
            colorPalette="teal"
            size="sm"
            borderRadius="full"
          >
            <Progress.Track>
              <Progress.Range />
            </Progress.Track>
          </Progress.Root>
        </Box>

        {/* Min Liquidity */}
        <HStack justify="space-between">
          <HStack gap={2}>
            <Icon color="gray.600">
              <Droplet size={14} />
            </Icon>
            <Text fontSize="xs" color="gray.600" className="coconat-regular-text">
              Min Liquidity
            </Text>
          </HStack>
          <Text fontSize="xs" color="gray.400" className="coconat-demi">
            ${opportunity.metadata.min_liquidity.toLocaleString()}
          </Text>
        </HStack>
            </VStack>
          </VStack>
        </Collapsible.Content>
        </Collapsible.Root>
      </Box>

      {/* Expand/Collapse Button - Full width at bottom */}
      <Box
        w="full"
        p={4}
        bg="gray.900/50"
        borderTop="1px solid"
        borderColor="border.subtle"
        borderBottomRadius="18px"
        cursor="pointer"
        onClick={() => setIsExpanded(!isExpanded)}
        _hover={{ bg: "teal.500/10" }}
        transition="all 0.2s"
      >
        <HStack justify="center" gap={2}>
          <Icon color="gray.400">
            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </Icon>
          <Text fontSize="sm" color="gray.400" fontWeight="600" className="coconat-demi">
            {isExpanded ? "Hide Details" : "Show Details"}
          </Text>
        </HStack>
      </Box>
    </Box>
  );
};
