import { useQuery } from '@tanstack/react-query';
import { useAccount } from 'wagmi';
import { myriadClient } from '@/lib/api/myriadClient';
import type { CompetitionMarket } from '@/types/myriad';

/**
 * Hook to get Myriad markets for competition
 */
export function useCompetitionMarkets(params?: {
  state?: 'open' | 'resolved';
  topic?: string;
  limit?: number;
}) {
  return useQuery<CompetitionMarket[]>({
    queryKey: ['myriad', 'markets', params],
    queryFn: async () => {
      return myriadClient.getCompetitionMarkets({
        state: params?.state,
        topics: params?.topic,
        limit: params?.limit || 50,
      });
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // 1 minute
  });
}

/**
 * Hook to get a specific market by slug
 */
export function useCompetitionMarket(slug: string | null) {
  return useQuery({
    queryKey: ['myriad', 'market', slug],
    queryFn: async () => {
      if (!slug) return null;
      const market = await myriadClient.getMarketBySlug(slug);
      return myriadClient.transformToCompetitionMarket(market);
    },
    enabled: !!slug,
    staleTime: 30000,
  });
}

/**
 * Hook to get market statistics
 */
export function useMarketStats() {
  return useQuery({
    queryKey: ['myriad', 'stats'],
    queryFn: async () => {
      return myriadClient.getMarketStats();
    },
    staleTime: 60000, // 1 minute
    refetchInterval: 120000, // 2 minutes
  });
}

/**
 * Hook to search markets
 */
export function useSearchMarkets(keyword: string) {
  return useQuery({
    queryKey: ['myriad', 'search', keyword],
    queryFn: async () => {
      if (!keyword || keyword.length < 2) return [];
      return myriadClient.searchMarkets(keyword);
    },
    enabled: keyword.length >= 2,
    staleTime: 30000,
  });
}

/**
 * Hook to get trending markets (by volume24h)
 */
export function useTrendingMarkets(limit: number = 10) {
  return useQuery({
    queryKey: ['myriad', 'trending', limit],
    queryFn: async () => {
      const markets = await myriadClient.getCompetitionMarkets({
        state: 'open',
        limit: 100,
      });

      // Sort by volume24h descending
      return markets
        .sort((a, b) => b.volume24h - a.volume24h)
        .slice(0, limit);
    },
    staleTime: 60000,
    refetchInterval: 120000,
  });
}

/**
 * Hook to get markets by category/topic
 */
export function useMarketsByCategory(category: string, limit: number = 20) {
  return useQuery({
    queryKey: ['myriad', 'category', category, limit],
    queryFn: async () => {
      if (!category || category === 'All') {
        return myriadClient.getCompetitionMarkets({
          state: 'open',
          limit,
        });
      }

      return myriadClient.getMarketsByTopic(category, {
        state: 'open',
        limit,
      }).then(response =>
        response.data.map(m => myriadClient.transformToCompetitionMarket(m))
      );
    },
    staleTime: 30000,
  });
}

/**
 * Hook for user portfolio (positions)
 * Note: Myriad API doesn't have a positions endpoint yet,
 * so we'll need to query on-chain or use a different approach
 */
export function useMyriadPositions() {
  const { address, isConnected } = useAccount();

  return useQuery({
    queryKey: ['myriad', 'positions', address],
    queryFn: async () => {
      if (!address) {
        throw new Error('Wallet not connected');
      }

      // TODO: Implement on-chain position querying
      // For now, return empty array
      console.warn('Myriad positions endpoint not yet implemented');
      return [];
    },
    enabled: isConnected && !!address,
    staleTime: 30000,
  });
}

/**
 * Hook to get available categories/topics
 */
export function useMarketCategories() {
  return useQuery({
    queryKey: ['myriad', 'categories'],
    queryFn: async () => {
      const markets = await myriadClient.getMarkets({ limit: 100 });

      // Extract unique topics
      const topicsSet = new Set<string>();
      markets.data.forEach(market => {
        market.topics.forEach(topic => topicsSet.add(topic));
      });

      return Array.from(topicsSet).sort();
    },
    staleTime: 300000, // 5 minutes (categories don't change often)
  });
}
