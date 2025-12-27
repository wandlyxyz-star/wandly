import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useCallback, useMemo } from "react";
import { apiClient } from "@/lib/api/client";
import type { MarketEvent, Market, SummaryStats, StatsApiResponse, EventMarketsApiResponse } from "../types";

interface UseOptimizedMarketDataParams {
  searchTerm?: string;
  selectedCategories?: string[];
  selectedPlatforms?: string[];
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  pageSize?: number;
  enableInfiniteScroll?: boolean;
  currentPage?: number;
  itemsPerPage?: number;
}

export const useOptimizedMarketData = (params: UseOptimizedMarketDataParams = {}) => {
  const queryClient = useQueryClient();
  const [expandedEvents, setExpandedEvents] = useState<Set<string>>(new Set());
  const [eventMarkets, setEventMarkets] = useState<Record<string, Market[]>>({});

  // Summary stats query with aggressive caching
  const { data: summaryStats } = useQuery({
    queryKey: ["summary-stats"],
    queryFn: async (): Promise<SummaryStats> => {
      try {
        const data = await apiClient.getStats() as StatsApiResponse;
        return {
          openEvents: data.total_events || data.open_events_count || 0,
          totalVolume24h: data.total_volume_24h || 0,
          totalMarkets: data.total_markets || 0,
        };
      } catch (error) {
        return {
          openEvents: 0,
          totalVolume24h: 0,
          totalMarkets: 0,
        };
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchInterval: 1000 * 60 * 5, // Auto-refresh every 5 minutes
  });

  // Normalize params for query key to ensure proper cache invalidation
  // NOTE: currentPage and itemsPerPage are NOT included in query key
  // because they don't affect the data fetching logic for infinite scroll
  const normalizedParams = useMemo(() => {
    const normalized = {
      searchTerm: params.searchTerm || null,
      selectedCategories: params.selectedCategories?.length ? [...params.selectedCategories].sort() : null,
      selectedPlatforms: params.selectedPlatforms?.length ? [...params.selectedPlatforms].sort() : null,
      sortColumn: params.sortColumn || null,
      sortDirection: params.sortDirection || null,
    };
    return normalized;
  }, [
    params.searchTerm,
    JSON.stringify(params.selectedCategories),
    JSON.stringify(params.selectedPlatforms),
    params.sortColumn,
    params.sortDirection,
  ]);

  // Events query with pagination and smart caching
  const eventsQuery = useQuery({
    queryKey: ["optimized-events", normalizedParams, params.currentPage, params.itemsPerPage],
    queryFn: async () => {
      const limit = params.itemsPerPage || params.pageSize || 25;
      const offset = params.currentPage ? (params.currentPage - 1) * limit : 0;

      // Build API parameters
      const apiParams = {
        limit,
        offset,
        search: params.searchTerm,
        sort_by: params.sortColumn,
        sort_order: params.sortDirection || 'desc',
      };

      // Handle filters - if multiple categories/platforms, make parallel requests
      if (params.selectedCategories && params.selectedCategories.length > 1) {
        // Multiple categories - fetch in parallel and merge
        const categoryPromises = params.selectedCategories.map(category =>
          apiClient.getEvents({
            ...apiParams,
            category,
            platform: params.selectedPlatforms?.[0], // Use first platform if any
          })
        );

        const results = await Promise.all(categoryPromises);

        // Merge and deduplicate results
        const eventMap = new Map();
        let totalCount = 0;

        results.forEach(result => {
          result.events?.forEach(event => {
            eventMap.set(event.event_id, event);
          });
          totalCount = Math.max(totalCount, result.total || 0);
        });

        return {
          events: Array.from(eventMap.values()) as MarketEvent[],
          pagination: {
            limit,
            offset,
            total: totalCount,
            has_more: offset + limit < totalCount
          }
        };
      } else {
        // Single category or no category
        const response = await apiClient.getEvents({
          ...apiParams,
          category: params.selectedCategories?.[0],
          platform: params.selectedPlatforms?.[0],
        });

        return {
          events: response.events || [],
          pagination: response.pagination || {
            limit,
            offset,
            total: response.events?.length || 0,
            has_more: false
          },
          metadata: response.metadata || null
        };
      }
    },
    staleTime: 0, // Always consider stale - refetch when query key changes
    gcTime: 1000 * 60 * 5, // Keep in cache for 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      return failureCount < 2; // Retry up to 2 times
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  });

  // Event markets fetching with caching
  const fetchEventMarkets = useCallback(async (eventId: string): Promise<Market[]> => {
    try {
      const data = await apiClient.getEventMarkets(eventId) as EventMarketsApiResponse;
      return data.markets || [];
    } catch (error) {
      return [];
    }
  }, []);

  const toggleEventExpansion = useCallback((eventId: string) => {
    setExpandedEvents(prevExpanded => {
      const newExpanded = new Set(prevExpanded);
      const wasExpanded = prevExpanded.has(eventId);

      if (wasExpanded) {
        // Collapse
        newExpanded.delete(eventId);
      } else {
        // Expand
        newExpanded.add(eventId);

        // Load markets asynchronously if not already loaded
        setEventMarkets(prevMarkets => {
          if (!prevMarkets[eventId]) {
            // Fetch in background
            fetchEventMarkets(eventId).then(markets => {
              setEventMarkets(prev => ({ ...prev, [eventId]: markets }));
            }).catch(err => {
              // Silently handle error
            });
          }
          return prevMarkets;
        });
      }

      return newExpanded;
    });
  }, [fetchEventMarkets]);

  // Get events and total from query data
  const allEvents = useMemo(() => {
    return eventsQuery.data?.events || [];
  }, [eventsQuery.data?.events]);

  const totalEvents = eventsQuery.data?.pagination.total || 0;

  // Get freshness metadata
  const freshnessMetadata = eventsQuery.data?.metadata || null;

  return {
    // Data
    summaryStats: summaryStats || {
      openEvents: 0,
      totalVolume24h: 0,
      totalMarkets: 0,
    },
    allEvents,
    expandedEvents,
    eventMarkets,
    totalEvents,
    freshnessMetadata,

    // Loading states
    loading: eventsQuery.isLoading || eventsQuery.isFetching,
    initialLoad: eventsQuery.isLoading && !eventsQuery.data,
    isFetchingNextPage: false,

    // Error handling
    error: eventsQuery.error?.message || null,
    retryCount: 0, // React Query handles retries

    // Actions
    handleRetry: () => eventsQuery.refetch(),
    loadMoreData: () => {}, // Not used in standard pagination
    toggleEventExpansion,
    hasMore: false, // Not used in standard pagination

    // Manual controls
    refetch: async () => {
      // Invalidate to mark as stale, then refetch
      await queryClient.invalidateQueries({ queryKey: ["optimized-events"] });
      return eventsQuery.refetch();
    },
  };
};