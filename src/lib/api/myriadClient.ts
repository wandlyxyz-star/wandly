import type {
  MyriadApiResponse,
  MyriadMarket,
  MyriadMarketsParams,
  CompetitionMarket,
  MYRIAD_NETWORKS,
} from '@/types/myriad';

/**
 * Myriad Protocol API Client
 * Docs: https://help.myriad.markets/developer-docs-v2
 */
class MyriadApiClient {
  private baseUrl: string;
  private apiKey: string;
  private networkId: number;

  constructor(baseUrl: string, apiKey: string, networkId: number = 56) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
    this.networkId = networkId;
  }

  /**
   * Make a request to the Myriad API
   * Uses Next.js API route proxy to avoid CORS issues
   */
  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    // Use Next.js API route as proxy
    const isClient = typeof window !== 'undefined';
    const url = isClient ? `/api/myriad${endpoint}` : `${this.baseUrl}${endpoint}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options?.headers as Record<string, string>,
    };

    // Only add auth headers on server-side
    if (!isClient) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
      headers['X-API-Key'] = this.apiKey;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Myriad API error: ${response.status} ${response.statusText} - ${errorText}`
      );
    }

    return response.json();
  }

  /**
   * Get markets from Myriad
   */
  async getMarkets(
    params?: MyriadMarketsParams
  ): Promise<MyriadApiResponse<MyriadMarket[]>> {
    const queryParams = new URLSearchParams();

    // Default to the configured network
    const finalParams: MyriadMarketsParams = {
      network_id: this.networkId,
      ...params,
    };

    // Build query string (use network_id with underscore!)
    Object.entries(finalParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, value.toString());
      }
    });

    const endpoint = `/markets${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

    return this.request<MyriadApiResponse<MyriadMarket[]>>(endpoint);
  }

  /**
   * Get a specific market by slug
   */
  async getMarketBySlug(slug: string): Promise<MyriadMarket> {
    const endpoint = `/markets/${slug}`;
    return this.request<MyriadMarket>(endpoint);
  }

  /**
   * Get open markets only
   */
  async getOpenMarkets(
    params?: Omit<MyriadMarketsParams, 'state'>
  ): Promise<MyriadApiResponse<MyriadMarket[]>> {
    return this.getMarkets({
      ...params,
      state: 'open',
    });
  }

  /**
   * Get resolved markets only
   */
  async getResolvedMarkets(
    params?: Omit<MyriadMarketsParams, 'state'>
  ): Promise<MyriadApiResponse<MyriadMarket[]>> {
    return this.getMarkets({
      ...params,
      state: 'resolved',
    });
  }

  /**
   * Get markets by topic
   */
  async getMarketsByTopic(
    topic: string,
    params?: Omit<MyriadMarketsParams, 'topics'>
  ): Promise<MyriadApiResponse<MyriadMarket[]>> {
    return this.getMarkets({
      ...params,
      topics: topic,
    });
  }

  /**
   * Transform Myriad market to competition format
   */
  transformToCompetitionMarket(market: MyriadMarket): CompetitionMarket {
    return {
      id: market.id.toString(),
      title: market.title,
      description: market.description,
      imageUrl: market.imageUrl,
      category: market.topics[0] || 'Other',
      topics: market.topics,
      state: market.state,
      publishedAt: new Date(market.publishedAt),
      expiresAt: new Date(market.expiresAt),
      volume: market.volume,
      volume24h: market.volume24h,
      liquidity: market.liquidity,
      outcomes: market.outcomes.map(outcome => ({
        id: outcome.id,
        title: outcome.title,
        price: outcome.price,
        priceChange24h: outcome.priceChange24h,
        shares: outcome.shares,
        imageUrl: outcome.imageUrl,
      })),
      token: {
        symbol: market.token.symbol,
        address: market.token.address,
        decimals: market.token.decimals,
      },
      resolutionSource: market.resolutionSource,
      resolutionTitle: market.resolutionTitle,
    };
  }

  /**
   * Get markets formatted for competition dashboard
   */
  async getCompetitionMarkets(
    params?: MyriadMarketsParams
  ): Promise<CompetitionMarket[]> {
    const response = await this.getMarkets(params);
    return response.data.map(market => this.transformToCompetitionMarket(market));
  }

  /**
   * Get market statistics
   */
  async getMarketStats(): Promise<{
    totalMarkets: number;
    openMarkets: number;
    resolvedMarkets: number;
    totalVolume: number;
    volume24h: number;
  }> {
    const allMarkets = await this.getMarkets({ limit: 100 }); // Max limit is 100

    const openMarkets = allMarkets.data.filter(m => m.state === 'open');
    const resolvedMarkets = allMarkets.data.filter(m => m.state === 'resolved');

    const totalVolume = allMarkets.data.reduce((sum, m) => sum + m.volume, 0);
    const volume24h = allMarkets.data.reduce((sum, m) => sum + m.volume24h, 0);

    return {
      totalMarkets: allMarkets.data.length,
      openMarkets: openMarkets.length,
      resolvedMarkets: resolvedMarkets.length,
      totalVolume,
      volume24h,
    };
  }

  /**
   * Search markets by keyword in title
   */
  async searchMarkets(keyword: string): Promise<CompetitionMarket[]> {
    const response = await this.getMarkets({ limit: 100 }); // Max limit is 100

    const filtered = response.data.filter(market =>
      market.title.toLowerCase().includes(keyword.toLowerCase())
    );

    return filtered.map(market => this.transformToCompetitionMarket(market));
  }

  /**
   * Get user's portfolio positions
   */
  async getUserPortfolio(
    address: string,
    params?: Omit<import('@/types/myriad').MyriadPortfolioParams, 'network_id'>
  ): Promise<import('@/types/myriad').MyriadApiResponse<import('@/types/myriad').MyriadPortfolioPosition[]>> {
    const queryParams = new URLSearchParams();

    // Add network_id
    queryParams.append('network_id', this.networkId.toString());

    // Add other params
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const endpoint = `/users/${address}/portfolio${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

    return this.request<import('@/types/myriad').MyriadApiResponse<import('@/types/myriad').MyriadPortfolioPosition[]>>(endpoint);
  }

  /**
   * Get user's trading events/history
   */
  async getUserEvents(
    address: string,
    params?: Omit<import('@/types/myriad').MyriadEventsParams, 'network_id'>
  ): Promise<import('@/types/myriad').MyriadApiResponse<import('@/types/myriad').MyriadUserEvent[]>> {
    const queryParams = new URLSearchParams();

    // Add network_id
    queryParams.append('network_id', this.networkId.toString());

    // Add other params
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const endpoint = `/users/${address}/events${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

    return this.request<import('@/types/myriad').MyriadApiResponse<import('@/types/myriad').MyriadUserEvent[]>>(endpoint);
  }

  /**
   * Calculate user statistics from portfolio and events
   */
  async getUserStats(address: string): Promise<{
    totalInvested: number;
    currentValue: number;
    unrealizedPnl: number;
    unrealizedPnlPercent: number;
    totalTrades: number;
    openPositions: number;
    totalVolume: number;
  }> {
    // Get portfolio and events in parallel
    const [portfolioResponse, eventsResponse] = await Promise.all([
      this.getUserPortfolio(address, { state: 'open' }),
      this.getUserEvents(address, { limit: 100 }),
    ]);

    const portfolio = portfolioResponse.data || [];
    const events = eventsResponse.data || [];

    // Calculate stats with null checks using actual API field names
    const totalInvested = portfolio.reduce((sum, pos) => {
      const invested = pos.value - pos.profit; // invested = current value - profit
      return sum + invested;
    }, 0);
    const currentValue = portfolio.reduce((sum, pos) => sum + (pos.value || 0), 0);
    const unrealizedPnl = portfolio.reduce((sum, pos) => sum + (pos.profit || 0), 0);
    const unrealizedPnlPercent = totalInvested > 0 ? (unrealizedPnl / totalInvested) * 100 : 0;

    const totalTrades = events.filter(e => e.type === 'buy' || e.type === 'sell').length;
    const openPositions = portfolio.length;

    const totalVolume = events
      .filter(e => e.type === 'buy' || e.type === 'sell')
      .reduce((sum, e) => sum + (e.amount || 0), 0);

    // Debug logging for volume calculation
    console.log('📊 User Stats Debug:', {
      address,
      totalEvents: events.length,
      tradeEvents: events.filter(e => e.type === 'buy' || e.type === 'sell').length,
      sampleEvent: events[0], // First event to see structure
      calculatedVolume: totalVolume,
      totalInvested,
      currentValue,
      unrealizedPnl,
    });

    return {
      totalInvested,
      currentValue,
      unrealizedPnl,
      unrealizedPnlPercent,
      totalTrades,
      openPositions,
      totalVolume,
    };
  }
}

// Export configured instance for BNB Chain
export const myriadClient = new MyriadApiClient(
  process.env.NEXT_PUBLIC_MYRIAD_API_BASE_URL || 'https://api-v2.myriadprotocol.com',
  process.env.NEXT_PUBLIC_MYRIAD_API_KEY || 'myr_sk_live_s1otx8qszb579g2sqj7y7ozbmktucr3xivy8tcx1zk',
  56 // BNB Chain
);

// Also export the class for custom instances
export { MyriadApiClient };
