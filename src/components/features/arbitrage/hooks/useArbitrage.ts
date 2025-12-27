import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { ArbitrageResponse } from '../types';

export const useArbitrage = (limit: number = 1, autoRefresh: boolean = true) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['arbitrage', limit],
    queryFn: async (): Promise<ArbitrageResponse> => {
      console.log(`🔄 Fetching arbitrage opportunities (limit: ${limit})...`);

      try {
        const response = await apiClient.getArbitrageOpportunities(limit) as ArbitrageResponse;
        console.log(`✅ Found ${response.total_opportunities} arbitrage opportunities`);
        return response;
      } catch (error) {
        console.error('❌ Error fetching arbitrage opportunities:', error);
        throw error;
      }
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: autoRefresh ? 60000 : false, // Refresh every 60s if enabled
    retry: 2,
  });

  const refresh = () => {
    console.log('🔄 Manual refresh triggered');
    queryClient.invalidateQueries({ queryKey: ['arbitrage'] });
  };

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error?.message || null,
    refresh,
    isRefreshing: query.isFetching && !query.isLoading,
  };
};
