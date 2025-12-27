"use client";

import { useState, useEffect } from "react";
import { Box, VStack, Text, HStack, Link as ChakraLink } from "@chakra-ui/react";
import { Zap, BookOpen } from "lucide-react";
import Link from "next/link";

// Components
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import {
  ArbitrageStats,
  ArbitrageControls,
  OpportunityList,
  AccessTierBadge,
} from "../components";

// Hooks
import { useArbitrage, useArbitrageStats } from "../hooks";
import { useNavigation } from "@/hooks/useNavigation";
import { useTotalWandBalance } from "@/hooks/useTotalWandBalance";
import { getUserTier, ACCESS_TIERS } from "../utils/tierSystem";

export const ArbitragePage = () => {
  const { setActive } = useNavigation();
  const { totalBalance } = useTotalWandBalance();

  // Get current tier for UI display and sorting logic
  const currentTier = getUserTier(totalBalance);

  // Always request max opportunities - backend will enforce tier limits via JWT
  const limit = 100;

  // Auto-refresh always enabled (no UI toggle)
  const autoRefresh = true;
  const [sortBy] = useState("profit_percentage"); // Always profit % desc

  const breadcrumbItems = [
    { label: "Market", href: "/market" },
    { label: "Arbitrage", icon: Zap },
  ];

  // Set active navigation item
  useEffect(() => {
    setActive("arbitrage");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch opportunities (tier-limited)
  const { data, isLoading, error, refresh, isRefreshing } = useArbitrage(
    limit,
    autoRefresh
  );

  // Fetch stats (public, no tier limit - all opportunities)
  const { data: statsData } = useArbitrageStats(autoRefresh);

  // Extract data from response
  const rawOpportunities = data?.opportunities || [];
  const metadata = data?.metadata;

  // Sort opportunities based on user tier
  // FREE: keep original order (end_date DESC from backend - furthest deadline first)
  // BASIC/PREMIUM: sort by profit (highest first)
  const opportunities = currentTier === "FREE"
    ? rawOpportunities
    : [...rawOpportunities].sort((a, b) =>
        (b.financials?.profit_percentage || 0) - (a.financials?.profit_percentage || 0)
      );

  // Use stats from dedicated endpoint (shows ALL opportunities, not tier-limited)
  const marketsScanned = statsData?.markets_scanned || 0;
  const totalOpportunities = statsData?.total_opportunities || 0;
  const topProfitPercentage = statsData?.top_profit_percentage || null;
  const processingStatus = (statsData?.status || "completed") as 'running' | 'completed' | 'failed';

  return (
    <Box px={{ base: 4, lg: 6 }} pt={{ base: 4, lg: 8 }} pb={{ base: 0, lg: 8 }}>
      <VStack align="stretch" gap={{ base: 4, md: 6 }}>
        {/* Header with Access Tier Badge */}
          <HStack justify="space-between" align="start" gap={4} flexWrap={{ base: "wrap", lg: "nowrap" }}>
            <VStack align="start" gap={2} flex={1} minW="0">
              <Breadcrumb items={breadcrumbItems} />
              <Text
                fontSize="28px"
                letterSpacing="-0.02em"
                color="gray.300"
                className="coconat-demi"
              >
                Arbitrage Opportunities
              </Text>
              <Text
                color="gray.600"
                fontSize="16px"
                className="coconat-regular-text"
              >
                AI-powered cross-platform arbitrage detection
              </Text>
              <ChakraLink asChild>
                <Link href="/docs/products/arbitrage">
                  <HStack gap={1} color="teal.500" fontSize="14px" _hover={{ color: "teal.400" }} transition="color 0.2s">
                    <BookOpen size={14} />
                    <Text className="coconat-regular-text">Learn how it works</Text>
                  </HStack>
                </Link>
              </ChakraLink>
            </VStack>

            {/* Access Tier Badge */}
            <VStack align={{ base: "stretch", lg: "end" }} gap={2} w={{ base: "100%", lg: "auto" }} minW={{ lg: "400px" }}>
              <AccessTierBadge />
              {metadata && (
                <HStack gap={3} mt={2}>
                  <HStack gap={2}>
                    <Box
                      w="8px"
                      h="8px"
                      borderRadius="full"
                      bg={
                        metadata.data_age_minutes === null || metadata.data_age_minutes === undefined
                          ? "gray.600"
                          : metadata.data_age_minutes < 30
                          ? "green.500"
                          : metadata.data_age_minutes < 60
                          ? "orange.500"
                          : "#D34A5C"
                      }
                    />
                    <Text fontSize="xs" color="gray.400" className="coconat-regular-text">
                      Updated {metadata.data_age_minutes != null ? (metadata.data_age_minutes < 1 ? "< 1 min" : `${Math.floor(metadata.data_age_minutes)} min`) : "N/A"} ago
                    </Text>
                  </HStack>
                  <Text fontSize="xs" color="gray.700">•</Text>
                  <Text fontSize="xs" color="gray.400" className="coconat-regular-text">
                    Next refresh: {metadata.next_refresh_minutes != null ? (metadata.next_refresh_minutes < 1 ? "< 1 min" : `${Math.floor(metadata.next_refresh_minutes)} min`) : "N/A"}
                  </Text>
                </HStack>
              )}
            </VStack>
          </HStack>

          {/* Stats Dashboard */}
          {!isLoading && (
            <ArbitrageStats
              marketsScanned={marketsScanned}
              totalOpportunities={totalOpportunities}
              topProfitPercentage={topProfitPercentage}
              processingStatus={processingStatus}
            />
          )}

          {/* Opportunities List */}
          <OpportunityList
            opportunities={opportunities}
            isLoading={isLoading}
            error={error}
            onRetry={refresh}
          />
        </VStack>
      </Box>
  );
};
