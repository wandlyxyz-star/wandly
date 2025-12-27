export interface Market {
  platform: string;
  market_id: string;
  market_title: string;
  price: number;
  url: string;
  liquidity: number;
  volume_24h: number;
  end_date?: string;
}

export interface ArbitrageOpportunity {
  buy_yes: Market;
  buy_no: Market;
  financials: {
    total_cost: number;
    guaranteed_payout: number;
    profit: number;
    profit_percentage: number;
  };
  metadata: {
    match_confidence: number;
    min_liquidity: number;
    detected_at: string;
  };
}

export interface ArbitrageResponse {
  total_opportunities: number;
  opportunities: ArbitrageOpportunity[];
  metadata: {
    cached_at: string | null;
    data_age_minutes: number | null;
    next_refresh_minutes: number | null;
    method: string;
    last_processing?: {
      status: 'running' | 'completed' | 'failed';
      markets_scanned: number;
      processing_time_seconds: number;
    };
  };
}

export interface ArbitrageStatsProps {
  marketsScanned: number;
  totalOpportunities: number;
  topProfitPercentage: number | null;
  processingStatus: 'running' | 'completed' | 'failed';
  processingTimeSeconds?: number;
}

export interface FreshnessIndicatorProps {
  dataAgeMinutes: number | null;
  nextRefreshMinutes: number | null;
  cachedAt: string | null;
}

export interface ArbitrageControlsProps {
  limit: number;
  onLimitChange: (limit: number) => void;
  autoRefresh: boolean;
  onAutoRefreshChange: (enabled: boolean) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  sortBy: string;
  onSortChange: (sortBy: string) => void;
  // Freshness indicator props
  dataAgeMinutes?: number | null;
  nextRefreshMinutes?: number | null;
  marketsScanned?: number;
}

export interface MarketCardProps {
  type: 'yes' | 'no';
  market: Market;
  platformColor: string;
}

export interface OpportunityCardProps {
  opportunity: ArbitrageOpportunity;
  index: number;
}

export interface OpportunityListProps {
  opportunities: ArbitrageOpportunity[];
  isLoading: boolean;
  error: string | null;
  onRetry?: () => void;
}
