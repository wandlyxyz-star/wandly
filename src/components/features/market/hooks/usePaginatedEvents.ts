import React from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import type { MarketEvent } from "../types";

interface PaginatedEventsParams {
  search?: string;
  category?: string | string[];
  platform?: string | string[];
  sort_by?: string;
  sort_order?: string;
}

interface PaginatedEventsResponse {
  events: MarketEvent[];
  pagination: {
    limit: number;
    offset: number;
    total: number;
    has_more: boolean;
  };
}

export const usePaginatedEvents = (params: PaginatedEventsParams = {}) => {
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch
  } = useInfiniteQuery({
    queryKey: ["paginated-events", params],
    queryFn: async ({ pageParam = 0 }): Promise<PaginatedEventsResponse> => {
      const limit = 1000;
      const offset = pageParam * limit;

      console.log(`📦 Fetching events page ${pageParam + 1} (${offset}-${offset + limit})...`);

      const response = await apiClient.getEvents({
        limit,
        offset,
        ...params
      });

      console.log(`✅ Page ${pageParam + 1} fetched: ${response.events?.length || 0} events`);

      return {
        events: response.events || [],
        pagination: response.pagination ? {
          limit: response.pagination.limit,
          offset: response.pagination.offset,
          total: response.pagination.total,
          has_more: response.pagination.has_more ?? false
        } : {
          limit,
          offset,
          total: response.events?.length || 0,
          has_more: false
        }
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      // Return next page number if there are more pages
      if (lastPage.pagination.has_more) {
        return allPages.length; // This will be the next page index
      }
      return undefined; // No more pages
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchInterval: false,
    retry: 1,
  });

  // Flatten all pages into a single array of events
  const allEvents = data?.pages.flatMap(page => page.events) || [];
  const totalEvents = data?.pages[0]?.pagination.total || 0;
  const hasMore = hasNextPage;

  return {
    events: allEvents,
    totalEvents,
    isLoading,
    error: error?.message || null,
    fetchNextPage,
    hasMore,
    isFetchingNextPage,
    refetch,
    // Helper to load all remaining events at once
    loadAllEvents: async () => {
      while (hasNextPage && !isFetchingNextPage) {
        await fetchNextPage();
      }
    }
  };
};

// Hook for getting all events at once (like the old behavior but with pagination)
export const useAllEvents = (params: PaginatedEventsParams = {}) => {
  const { data, isLoading, error } = useInfiniteQuery({
    queryKey: ["all-events", params],
    queryFn: async ({ pageParam = 0 }): Promise<PaginatedEventsResponse> => {
      const limit = 1000;
      const offset = pageParam * limit;

      console.log(`📦 Fetching all events batch ${pageParam + 1} (${offset}-${offset + limit})...`);

      const response = await apiClient.getEvents({
        limit,
        offset,
        ...params
      });

      return {
        events: response.events || [],
        pagination: response.pagination ? {
          limit: response.pagination.limit,
          offset: response.pagination.offset,
          total: response.pagination.total,
          has_more: response.pagination.has_more ?? false
        } : {
          limit,
          offset,
          total: response.events?.length || 0,
          has_more: false
        }
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.pagination.has_more) {
        return allPages.length;
      }
      return undefined;
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
    refetchInterval: false,
    retry: 1,
  });

  // Auto-fetch all pages
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ["all-events", params],
    queryFn: async () => ({ events: [], pagination: { limit: 0, offset: 0, total: 0, has_more: false } }), // Dummy function since we're using the same query
    initialPageParam: 0,
    getNextPageParam: () => undefined,
    enabled: false, // We'll trigger this manually
  });

  // Effect to automatically fetch all pages
  React.useEffect(() => {
    const loadAllPages = async () => {
      if (data && hasNextPage && !isFetchingNextPage) {
        await fetchNextPage();
      }
    };
    loadAllPages();
  }, [data, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const allEvents = data?.pages.flatMap(page => page.events) || [];
  const totalEvents = data?.pages[0]?.pagination.total || 0;

  return {
    events: allEvents,
    totalEvents,
    isLoading: isLoading || (hasNextPage && !error),
    error: error?.message || null,
  };
};