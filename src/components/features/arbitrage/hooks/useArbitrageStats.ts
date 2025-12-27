import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';

interface StatsApiResponse {
  total_markets: number;
  total_events?: number;
  total_volume_24h: number;
  total_liquidity: number;
  platforms_count: number;
  total_outcomes: number;
}

export interface ArbitrageStats {
  markets_scanned: number;
  total_opportunities: number;
  top_profit_percentage: number;
  last_update: string | null;
  status: string;
}

export const useArbitrageStats = (autoRefresh: boolean = true) => {
  const query = useQuery({
    queryKey: ['arbitrageStats'],
    queryFn: async (): Promise<ArbitrageStats> => {
      console.log('📊 Fetching arbitrage stats...');

      try {
        // Fetch both arbitrage stats and general stats (backend calculates total_markets)
        const [arbitrageStats, generalStats] = await Promise.all([
          apiClient.getArbitrageStats() as Promise<ArbitrageStats>,
          apiClient.getStats() as Promise<StatsApiResponse>
        ]);

        console.log(`✅ Got arbitrage stats: ${arbitrageStats.total_opportunities} opportunities, ${generalStats.total_markets} total markets`);

        // Return stats with markets_scanned from /stats endpoint (backend-calculated)
        return {
          ...arbitrageStats,
          markets_scanned: generalStats.total_markets
        };
      } catch (error) {
        console.error('❌ Error fetching arbitrage stats:', error);
        throw error;
      }
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: autoRefresh ? 60000 : false, // Refresh every 60s if enabled
    retry: 2,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error?.message || null,
  };
};
