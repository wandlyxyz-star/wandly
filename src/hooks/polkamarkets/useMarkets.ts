import { useState, useCallback } from 'react';
import { usePolkamarkets } from './usePolkamarkets';

interface MyriadApiOutcome {
  id?: number;
  title?: string;
  name?: string;
  price?: string;
  probability?: string;
  shares?: number;
}

interface MyriadApiMarket {
  id?: string;
  market_id?: string;
  title?: string;
  question?: string;
  name?: string;
  image_url?: string;
  imageUrl?: string;
  image?: string;
  category?: string;
  outcomes?: MyriadApiOutcome[];
  liquidity?: string;
  volume?: string;
  volume_24h?: string;
  expiresAt?: string;
  createdAt?: string;
  publishedAt?: string;
  created_at?: string;
  resolved_outcome_id?: number;
}

export interface MarketOutcome {
  id: number;
  title: string;
  price: number;
  shares?: number;
}

export interface Market {
  id: string;
  title: string;
  imageUrl?: string;
  category?: string;
  outcomes: MarketOutcome[];
  state: string; // open, closed, resolved
  liquidity?: number;
  volume?: number;
  expiresAt?: number;
  createdAt?: number;
  resolvedOutcomeId?: number;
}

/**
 * Hook to fetch and manage Myriad/Polkamarkets markets
 */
export function useMarkets() {
  const { predictionMarket, isConnected } = usePolkamarkets();
  const [markets, setMarkets] = useState<Market[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch open markets from Myriad API
   */
  const fetchMarkets = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Fetch open markets directly from Myriad API
      // token_address: USDT on BNB Chain
      const response = await fetch(
        'https://api-v2.myriadprotocol.com/markets?state=open&network_id=56&page=1&limit=20&sort=volume_24h&token_address=0x55d398326f99059fF775485246999027B3197955',
        {
          headers: {
            'x-api-key': 'myr_sk_live_s1otx8qszb579g2sqj7y7ozbmktucr3xivy8tcx1zk',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      console.log('📊 Myriad API response:', data);

      // Transform to our Market interface
      const formattedMarkets: Market[] = (data.data || data.markets || data).map((market: MyriadApiMarket) => {
        // Parse expiresAt from API (camelCase format: "2025-11-30T23:59:00.000Z")
        let expiresAtTimestamp: number | undefined;
        if (market.expiresAt) {
          try {
            const parsed = new Date(market.expiresAt);
            if (!isNaN(parsed.getTime())) {
              expiresAtTimestamp = parsed.getTime() / 1000; // Convert to seconds
            }
          } catch (e) {
            console.error('Failed to parse expiry date:', market.expiresAt, e);
          }
        }

        // Parse createdAt/publishedAt
        let createdAtTimestamp: number | undefined;
        const createdDate = market.createdAt || market.publishedAt || market.created_at;
        if (createdDate) {
          try {
            const parsed = new Date(createdDate);
            if (!isNaN(parsed.getTime())) {
              createdAtTimestamp = parsed.getTime() / 1000;
            }
          } catch (e) {
            console.error('Failed to parse created date:', createdDate, e);
          }
        }

        return {
          id: market.id?.toString() || market.market_id?.toString(),
          title: market.title || market.question || market.name || 'Untitled Market',
          imageUrl: market.image_url || market.imageUrl || market.image,
          category: market.category,
          outcomes: market.outcomes?.map((outcome: MyriadApiOutcome, index: number) => ({
            id: outcome.id || index,
            title: outcome.title || outcome.name || `Outcome ${index + 1}`,
            price: parseFloat(outcome.price || outcome.probability || '0.5'),
            shares: outcome.shares,
          })) || [
            { id: 0, title: 'Yes', price: 0.5 },
            { id: 1, title: 'No', price: 0.5 },
          ],
          state: 'open',
          liquidity: parseFloat(market.liquidity || '0'),
          volume: parseFloat(market.volume || market.volume_24h || '0'),
          expiresAt: expiresAtTimestamp,
          createdAt: createdAtTimestamp,
          resolvedOutcomeId: market.resolved_outcome_id,
        };
      });

      console.log('📊 Formatted markets:', formattedMarkets.length);
      setMarkets(formattedMarkets);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch markets';
      setError(errorMessage);
      console.error('Fetch markets error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [predictionMarket]);

  /**
   * Fetch a single market by ID
   */
  const fetchMarket = useCallback(
    async (marketId: string): Promise<Market | null> => {
      if (!predictionMarket) {
        setError('Polkamarkets client not initialized');
        return null;
      }

      setIsLoading(true);
      setError(null);

      try {
        const market = await predictionMarket.getMarketData({ marketId });

        const formattedMarket: Market = {
          id: marketId,
          title: market.title || market.question || 'Untitled Market',
          imageUrl: market.imageUrl || market.image,
          category: market.category,
          outcomes: (market.outcomes as Array<Record<string, unknown>> | undefined)?.map((outcome: Record<string, unknown>, index: number) => ({
            id: index,
            title: String(outcome.title || outcome.name || `Outcome ${index + 1}`),
            price: Number(outcome.price) || 0.5,
            shares: outcome.shares !== undefined ? Number(outcome.shares) : undefined,
          })) || [
            { id: 0, title: 'Yes', price: 0.5 },
            { id: 1, title: 'No', price: 0.5 },
          ],
          state: market.state,
          liquidity: market.liquidity,
          volume: market.volume,
          expiresAt: market.expiresAt,
          createdAt: market.createdAt,
          resolvedOutcomeId: market.resolvedOutcomeId,
        };

        return formattedMarket;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch market';
        setError(errorMessage);
        console.error('Fetch market error:', err);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [predictionMarket]
  );

  return {
    markets,
    fetchMarkets,
    fetchMarket,
    isLoading,
    error,
    isConnected,
  };
}
