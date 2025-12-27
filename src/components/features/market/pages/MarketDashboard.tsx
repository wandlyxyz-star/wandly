"use client";

import {
  Box,
  VStack,
  Text,
  Grid,
  HStack,
  Input,
  Stack,
  IconButton,
} from "@chakra-ui/react";
import { Home, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SummaryStats } from "../components/SummaryStats"
import { TrendingEvents } from "../components/TrendingEvents";
import { BiggestMovers } from "../components/BiggestMovers";
import { MarketTable } from "../components/MarketTable";
import { LoadingSpinner } from "../../../common/LoadingSpinner";
import { ErrorDisplay } from "../../../common/ErrorDisplay";
import { FreshnessIndicator } from "../../../common/FreshnessIndicator";
import { apiClient } from "@/lib/api/client";
import type { MarketEvent } from "../types";

interface FreshnessMetadata {
  cached_at: string | null | undefined;
  data_age_minutes: number | null | undefined;
  next_refresh_minutes: number | null | undefined;
}

// Using MarketEvent from types/index.ts
// Fixed TypeScript errors and updated table row colors


import { API_CONFIG } from "@/lib/api/config";

// Configuration
const MAX_RETRIES = 3;

export const MarketDashboard = () => {
  // State

  const [trendingEvents, setTrendingEvents] = useState<MarketEvent[]>([]);
  const [biggestMovers, setBiggestMovers] = useState<MarketEvent[]>([]);
  const [allMarkets, setAllMarkets] = useState<MarketEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [totalEvents, setTotalEvents] = useState(0);
  const [freshnessMetadata, setFreshnessMetadata] = useState<FreshnessMetadata | null>(null);

  // Table state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const [sortColumn, setSortColumn] = useState<string>("volume");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [searchTerm, setSearchTerm] = useState("");

  const breadcrumbItems = [{ label: "Home", icon: Home }, { label: "Market" }];

  // Event handlers
  const handleRetry = () => {
    if (retryCount < MAX_RETRIES) {
      setRetryCount((prev) => prev + 1);
      // Don't clear error immediately - let it show in modal with loading state
      setLoading(true);
    }
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("desc");
    }
  };

  // Data processing with useMemo to prevent unnecessary recalculations
  const filteredMarkets = useMemo(() => {
    if (!searchTerm.trim()) return allMarkets;
    const lowerSearch = searchTerm.toLowerCase();
    return allMarkets.filter((market) =>
      market.title.toLowerCase().includes(lowerSearch)
    );
  }, [allMarkets, searchTerm]);

  const sortedMarkets = useMemo(() => {
    return [...filteredMarkets].sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortColumn) {
        case "title":
          aValue = a.title;
          bValue = b.title;
          break;
        case "volume24h":
          aValue = a.total_volume_24h || 0;
          bValue = b.total_volume_24h || 0;
          break;
        case "liquidity":
          aValue = a.total_liquidity || 0;
          bValue = b.total_liquidity || 0;
          break;
        case "volume":
          aValue = a.total_volume_24h || 0;
          bValue = b.total_volume_24h || 0;
          break;
        default:
          aValue = a.total_volume_24h || 0;
          bValue = b.total_volume_24h || 0;
      }

      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
      }

      return sortDirection === "asc"
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    });
  }, [filteredMarkets, sortColumn, sortDirection]);

  const { totalPages, startIndex, paginatedMarkets } = useMemo(() => {
    const total = Math.ceil(sortedMarkets.length / itemsPerPage);
    const start = (currentPage - 1) * itemsPerPage;
    const paginated = sortedMarkets.slice(start, start + itemsPerPage);
    return { totalPages: total, startIndex: start, paginatedMarkets: paginated };
  }, [sortedMarkets, currentPage, itemsPerPage]);

  // Reset page when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortColumn, sortDirection]);

  // API call
  useEffect(() => {
    const fetchMarketData = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await apiClient.getEvents({ limit: 10000 });

        // Extract events from response
        let events: MarketEvent[] = [];

        if (Array.isArray(data)) {
          events = data;
        } else if (data.events && Array.isArray(data.events)) {
          events = data.events;
        } else if (data.data && Array.isArray(data.data)) {
          events = data.data;
        } else {
          events = [];
        }

        setTotalEvents(data.total || events.length);

        // Extract freshness metadata
        console.log('API Response metadata:', data.metadata);
        if (data.metadata) {
          setFreshnessMetadata({
            cached_at: data.metadata.cached_at,
            data_age_minutes: data.metadata.data_age_minutes,
            next_refresh_minutes: data.metadata.next_refresh_minutes,
          });
        }

        // Sort events for trending/movers
        const sortedBy24hVolume = [...events].sort((a, b) => {
          const aVol = a.total_volume_24h || 0;
          const bVol = b.total_volume_24h || 0;
          return bVol - aVol;
        });

        const sortedByTotalVolume = [...events].sort((a, b) => {
          return (b.volume || 0) - (a.volume || 0);
        });

        // Update state
        setAllMarkets(events);
        setTrendingEvents(sortedBy24hVolume.slice(0, 5));
        setBiggestMovers(sortedByTotalVolume.slice(0, 5));
        setRetryCount(0);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to fetch market data";
        setError(errorMessage);

        if (retryCount < MAX_RETRIES) {
          setTimeout(() => {
            setRetryCount((prev) => prev + 1);
          }, 3000);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMarketData();
  }, [retryCount]);

  // Loading state
  if (loading) {
    return (
      <LoadingSpinner
        title="Market Dashboard"
        subtitle="Loading prediction markets data..."
        endpoint={`${API_CONFIG.BASE_URL}/events?limit=10000`}
        retryCount={retryCount}
        maxRetries={MAX_RETRIES}
      />
    );
  }

  // Error state
  if (error) {
    return (
      <ErrorDisplay
        title="Market Dashboard"
        subtitle="Live prediction markets data and analytics"
        errorMessage={error}
        apiEndpoint={`${API_CONFIG.BASE_URL}/events`}
        retryCount={retryCount}
        maxRetries={MAX_RETRIES}
        onRetry={handleRetry}
        isLoading={loading}
      />
    );
  }

  // Main render
  return (
    <Box p={{ base: 4, md: 6, lg: 8 }}>
      <VStack align="stretch" gap={{ base: 6, md: 8 }}>
        {/* Header */}
        <Box>
          <Breadcrumb items={breadcrumbItems} />
          <Text as="h1" fontSize={{ base: "24px", md: "28px" }} letterSpacing="-0.02em" className="coconat-demi">
            Market Dashboard
          </Text>
          <Text color="gray.600" fontSize={{ base: "14px", md: "16px" }} mt={2}>
            Live prediction markets data and analytics
            {totalEvents > 0 && (
              <Text as="span" color="colorPalette.500" ml={2} display={{ base: "block", sm: "inline" }}>
                • {totalEvents} total events available
              </Text>
            )}
          </Text>
          {freshnessMetadata && (
            <Box mt={3}>
              <FreshnessIndicator
                dataAgeMinutes={freshnessMetadata.data_age_minutes}
                nextRefreshMinutes={freshnessMetadata.next_refresh_minutes}
                cachedAt={freshnessMetadata.cached_at}
              />
            </Box>
          )}
        </Box>

        {/* Summary Statistics */}
        <SummaryStats />

        {/* Trending and Movers */}
        <Grid templateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap={6}>
          <TrendingEvents events={trendingEvents} />
          <BiggestMovers events={biggestMovers} />
        </Grid>

        {/* Main Data Table */}
        <Box
          bg="black"
          border="2px solid"
          borderColor="bg.subtle"
          borderRadius="12px"
          p={{ base: 4, md: 6 }}
        >
          <Stack direction={{ base: "column", lg: "row" }} justify="space-between" mb={6} gap={4}>
            <Text fontSize={{ base: "16px", md: "18px" }} className="coconat-demi">
              All Markets ({allMarkets.length})
            </Text>

            <Stack direction={{ base: "column", md: "row" }} gap={4}>
              <HStack>
                <Box color="gray.800">
                  <Search size={16} />
                </Box>
                <Input
                  placeholder="Search markets..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  bg="black"
                  border="2px solid"
                  borderColor="bg.subtle"
                  w={{ base: "100%", md: "200px" }}
                  size="sm"
                />
              </HStack>

              <Stack gap={2} display={{ base: "none", md: "flex" }}>
                <Text fontSize="xs" color="gray.600">
                  Items per page:
                </Text>
                <HStack gap={2}>
                  {[10, 25, 50].map((size) => (
                    <Text
                      key={size}
                      fontSize="sm"
                      color={itemsPerPage === size ? "colorPalette.500" : "fg.muted"}
                      cursor="pointer"
                      fontWeight={itemsPerPage === size ? "600" : "400"}
                      onClick={() => {
                        setItemsPerPage(size);
                        setCurrentPage(1);
                      }}
                      _hover={{ color: "colorPalette.500" }}
                    >
                      {size}
                    </Text>
                  ))}
                </HStack>
              </Stack>
            </Stack>
          </Stack>

          <MarketTable
            events={paginatedMarkets}
            expandedEvents={new Set()}
            eventMarkets={{}}
            onSort={handleSort}
            sortColumn={sortColumn}
            sortDirection={sortDirection}
          />

          {/* Pagination */}
          <HStack justify="space-between" mt={6}>
            <Text fontSize="sm" color="gray.600">
              Showing {startIndex + 1} to{" "}
              {Math.min(startIndex + itemsPerPage, sortedMarkets.length)} of{" "}
              {sortedMarkets.length} results
            </Text>

            <HStack gap={2}>
              <IconButton
                variant="ghost"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                <ChevronLeft />
              </IconButton>

              <Text fontSize="sm">
                Page {currentPage} of {totalPages}
              </Text>

              <IconButton
                variant="ghost"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                <ChevronRight />
              </IconButton>
            </HStack>
          </HStack>
        </Box>
      </VStack>
    </Box>
  );
};

