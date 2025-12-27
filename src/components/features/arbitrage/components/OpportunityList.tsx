import { VStack, Box, Text, Skeleton, Stack, Grid } from "@chakra-ui/react";
import { AlertCircle } from "lucide-react";
import { OpportunityCard } from "./OpportunityCard";
import { LockedOpportunityCard } from "./LockedOpportunityCard";
import type { OpportunityListProps } from "../types";
import { useTotalWandBalance } from "@/hooks/useTotalWandBalance";
import { getUserTier, getNextTier, ACCESS_TIERS, isChristmasEvent } from "../utils/tierSystem";

export const OpportunityList = ({
  opportunities,
  isLoading,
  error,
  onRetry,
}: OpportunityListProps) => {
  const { totalBalance } = useTotalWandBalance();
  const isEventActive = isChristmasEvent();
  const currentTier = getUserTier(totalBalance);
  const nextTierInfo = getNextTier(totalBalance);
  // Don't show locked card during Christmas event (everyone has PREMIUM access)
  const shouldShowLockedCard = !isEventActive && currentTier !== "PREMIUM" && nextTierInfo;

  // Calculate tokens needed for Premium (for FREE and BASIC users)
  const tokensNeededForFull = currentTier === "FREE" || currentTier === "BASIC"
    ? Math.max(0, ACCESS_TIERS.PREMIUM.minBalance - totalBalance)
    : undefined;

  // Loading state or 401 error (wallet switching)
  // Show loader instead of 401 error during wallet changes
  const is401Error = error?.includes("401") || error?.includes("Unauthorized");

  if (isLoading || is401Error) {
    return (
      <Grid
        templateColumns={{ base: "1fr", lg: "repeat(2, 1fr)" }}
        gap={6}
      >
        {[1, 2, 3, 4].map((i) => (
          <Box
            key={i}
            bg="gray.950/30"
            borderRadius="20px"
            p={{ base: 4, md: 6 }}
            h="400px"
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
            <Stack direction={{ base: "column", md: "row" }} gap={4}>
              <Skeleton height="100%" flex={1} borderRadius="12px" />
              <Skeleton height="100%" flex={1} borderRadius="12px" />
            </Stack>
          </Box>
        ))}
      </Grid>
    );
  }

  // Error state (only non-401 errors)
  if (error) {
    return (
      <Box
        bg="gray.950/30"
        border="2px solid"
        borderColor="#D34A5C30"
        borderRadius="20px"
        p={{ base: 6, md: 8 }}
        textAlign="center"
      >
        <VStack gap={4}>
          <Box color="#D34A5C">
            <AlertCircle size={48} />
          </Box>
          <Text fontSize="lg" color="#D34A5C" className="coconat-demi">
            Error Loading Opportunities
          </Text>
          <Text fontSize="sm" color="gray.500" className="coconat-regular-text">
            {error}
          </Text>
          {onRetry && (
            <Box
              as="button"
              onClick={onRetry}
              px={4}
              py={2}
              bg="#D34A5C10"
              color="#D34A5C"
              borderRadius="8px"
              fontSize="sm"
              fontWeight="600"
              className="coconat-demi"
              _hover={{ bg: "#D34A5C20" }}
              transition="all 0.2s"
            >
              Try Again
            </Box>
          )}
        </VStack>
      </Box>
    );
  }

  // Empty state
  if (opportunities.length === 0) {
    return (
      <Box
        bg="gray.950/30"
        border="2px solid"
        borderColor="gray.950/60"
        borderRadius="20px"
        p={{ base: 6, md: 8 }}
        textAlign="center"
      >
        <VStack gap={4}>
          <Text fontSize="4xl">🔍</Text>
          <Text fontSize="lg" color="gray.400" className="coconat-demi">
            No Opportunities Found
          </Text>
          <Text fontSize="sm" color="gray.600" className="coconat-regular-text">
            No arbitrage opportunities detected at the moment. Check back later!
          </Text>
        </VStack>
      </Box>
    );
  }

  // Get max opportunities based on tier
  const maxOpportunities = ACCESS_TIERS[currentTier].maxOpportunities;

  // Filter out malformed opportunities and limit to tier
  const validOpportunities = opportunities.filter(opp => opp?.buy_yes && opp?.buy_no);
  const accessibleOpportunities = validOpportunities.slice(0, maxOpportunities === Infinity ? validOpportunities.length : maxOpportunities);

  return (
    <Grid
      templateColumns={{ base: "1fr", lg: "repeat(2, 1fr)" }}
      gap={6}
    >
      {accessibleOpportunities.map((opp, index) => (
        <OpportunityCard
          key={`opportunity-${index}`}
          opportunity={opp}
          index={index}
        />
      ))}

      {/* Show locked card for FREE and BASIC users who can upgrade */}
      {shouldShowLockedCard && nextTierInfo && (
        <LockedOpportunityCard
          currentTier={currentTier}
          nextTierName={ACCESS_TIERS[nextTierInfo.tier].name}
          tokensNeeded={nextTierInfo.tokensNeeded}
          tokensNeededForFull={tokensNeededForFull}
        />
      )}
    </Grid>
  );
};
