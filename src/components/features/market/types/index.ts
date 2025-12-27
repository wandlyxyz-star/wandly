export interface MarketEvent {
  event_id: string;
  platform: string;
  title: string;
  slug: string;
  url: string;
  image_url?: string;
  category: string;
  normalized_category?: string;
  start_date: string;
  end_date: string;
  startDate?: string;
  endDate?: string;
  last_fetched_at: string;
  markets_count?: number;
  total_volume_24h: number;
  total_liquidity: number;
  outcome_count?: number;
  outcomes_count?: number;
  volume?: number;
  full_event_json?: {
    volume?: number;
    [key: string]: unknown;
  };
}

export interface ApiResponse {
  events?: MarketEvent[];
  data?: MarketEvent[];
  total?: number;
  limit?: number;
  offset?: number;
  pagination?: {
    total: number;
    limit: number;
    offset: number;
    has_more?: boolean;
  };
  metadata?: {
    cached_at?: string | null;
    data_age_minutes?: number | null;
    next_refresh_minutes?: number | null;
    normalized_categories?: boolean;
    filters_applied?: Record<string, unknown>;
  };
}

export interface SummaryStats {
  openEvents: number;
  totalVolume24h: number;
  totalMarkets: number;
}

export interface MarketTableProps {
  events: MarketEvent[];
  expandedEvents: Set<string>;
  eventMarkets: Record<string, Market[]>;
  onSort: (column: string) => void;
  sortColumn: string;
  sortDirection: "asc" | "desc";
  getCategoryColor?: (category: string) => string;
  onEventClick?: (event: MarketEvent) => void;
  onToggleEvent?: (eventId: string) => void;
}

export interface TrendingEventsProps {
  events: MarketEvent[];
  maxEvents?: number;
}

export interface BiggestMoversProps {
  events: MarketEvent[];
  maxEvents?: number;
}

export interface SummaryStatsProps {
  openEvents: number;
  totalVolume24h: number;
  totalMarkets: number;
}

export interface LoadingSpinnerProps {
  title?: string;
  subtitle?: string;
  endpoint?: string;
  retryCount?: number;
  maxRetries?: number;
}

export interface ErrorDisplayProps {
  title?: string;
  subtitle?: string;
  errorMessage: string;
  apiEndpoint?: string;
  retryCount?: number;
  maxRetries?: number;
  onRetry?: () => void;
}

export interface Platform {
  platform: string;
  events_count: number;
  markets_count: number;
  total_volume_24h: number;
  total_liquidity: number;
  avg_volume_24h: number;
}

export interface PlatformData {
  platforms: Platform[];
  totalStats: {
    events_count: number;
    markets_count: number;
    total_volume_24h: number;
    total_liquidity: number;
  };
}

export interface Market {
  market_id: string;
  platform: string;
  market_title: string;
  event_title: string;
  volume_24h: number;
  liquidity: number;
  market_url: string;
  image_url: string | null;
  category: string;
  start_date: string;
  end_date: string;
  event?: {
    event_id: string;
    title: string;
    slug: string;
    url: string;
    image_url?: string;
    category: string;
    startDate: string;
    endDate: string;
  };
  outcomes: Array<{
    outcome_name: string;
    current_price: number;
    previous_price: number;
    price_change_24h: number;
    price_change_percent: number | null;
    bid_price: number;
    ask_price: number;
    outcome_index: number;
  }>;
  last_updated: string;
}

export interface MarketsApiResponse {
  markets: Market[];
  pagination: {
    limit: number;
    offset: number;
    total: number;
    has_more: boolean;
  };
}

export type SortDirection = "asc" | "desc";
export type SortColumn = "title" | "volume" | "liquidity" | "volume24h";

export interface StatsApiResponse {
  open_events_count?: number;
  total_events?: number;
  total_liquidity: number;
  total_volume_24h: number;
  platforms_count: number;
  total_markets: number;
  total_outcomes: number;
}

export type PlatformsApiResponse = Platform[];

export interface CategoriesApiResponse {
  categories: Array<{
    category: string;
  }>;
}

export interface EventMarketsApiResponse {
  markets: Market[];
  event_id: string;
  event_title: string;
  platform: string;
  category: string;
  url: string;
  image_url: string;
}
