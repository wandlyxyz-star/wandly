import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import type { MarketsApiResponse, SummaryStats, StatsApiResponse, PlatformsApiResponse } from "@/components/features/market/types";

interface FetchMarketsParams {
  page?: number;
  search?: string;
  categories?: string[];
  platforms?: string[];
  sortColumn?: string;
  sortDirection?: "asc" | "desc";
  limit?: number;
}

export const useStatsQuery = () => {
  return useQuery({
    queryKey: ["stats"],
    queryFn: async (): Promise<SummaryStats> => {
      const data = await apiClient.getStats() as StatsApiResponse;
      return {
        openEvents: data.total_events || data.open_events_count || 0,
        totalVolume24h: data.total_volume_24h || 0,
        totalMarkets: data.total_markets || 0,
      };
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
    refetchInterval: 1000 * 60 * 5, // 5 minutes
  });
};

export const useMarketsQuery = (params: FetchMarketsParams) => {
  return useQuery({
    queryKey: ["markets", params],
    queryFn: async (): Promise<import('@/components/features/market/types').ApiResponse> => {
      const eventsParams = {
        limit: params.limit,
        offset: params.page ? (params.page - 1) * (params.limit || 50) : 0,
        search: params.search,
        category: params.categories?.[0],
        platform: params.platforms?.[0],
        sort_by: params.sortColumn,
        sort_order: params.sortDirection,
      };

      // Remove undefined values
      Object.keys(eventsParams).forEach(key => {
        if (eventsParams[key as keyof typeof eventsParams] === undefined) {
          delete eventsParams[key as keyof typeof eventsParams];
        }
      });

      return apiClient.getEvents(eventsParams);
    },
    staleTime: 1000 * 60 * 1, // 1 minute
    refetchInterval: 1000 * 60 * 3, // 3 minutes
  });
};

export const useInfiniteMarketsQuery = (params: Omit<FetchMarketsParams, 'page'>) => {
  return useInfiniteQuery({
    queryKey: ["markets", "infinite", params],
    queryFn: async ({ pageParam = 1 }): Promise<import('@/components/features/market/types').ApiResponse> => {
      const eventsParams = {
        limit: params.limit || 50,
        offset: (pageParam - 1) * (params.limit || 50),
        search: params.search,
        category: params.categories?.[0],
        platform: params.platforms?.[0],
        sort_by: params.sortColumn,
        sort_order: params.sortDirection,
      };

      // Remove undefined values
      Object.keys(eventsParams).forEach(key => {
        if (eventsParams[key as keyof typeof eventsParams] === undefined) {
          delete eventsParams[key as keyof typeof eventsParams];
        }
      });

      return apiClient.getEvents(eventsParams);
    },
    getNextPageParam: (lastPage) => {
      // Check if there are more pages based on total and current offset
      const pagination = lastPage.pagination;
      if (pagination) {
        const nextOffset = (pagination.offset || 0) + (pagination.limit || 50);
        if (nextOffset < (pagination.total || 0)) {
          return Math.floor(nextOffset / (pagination.limit || 50)) + 1;
        }
      }
      return undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 1, // 1 minute
    refetchInterval: 1000 * 60 * 3, // 3 minutes
  });
};

export const useCategoriesQuery = () => {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async (): Promise<string[]> => {
      const data = await apiClient.getCategories();
      // Map category objects to strings
      if (Array.isArray(data.categories)) {
        return data.categories.map((cat: string | { category: string }) => typeof cat === 'string' ? cat : cat.category);
      }
      return [];
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
    refetchInterval: false, // Don't auto-refetch
  });
};

export const usePlatformsQuery = () => {
  return useQuery({
    queryKey: ["platforms"],
    queryFn: async (): Promise<string[]> => {
      const data = await apiClient.getPlatforms() as PlatformsApiResponse;
      return data?.map(p => p.platform) || [];
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
    refetchInterval: false, // Don't auto-refetch
  });
};