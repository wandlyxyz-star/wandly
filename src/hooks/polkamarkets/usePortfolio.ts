import { useState, useCallback, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { usePolkamarkets } from './usePolkamarkets';

export interface PortfolioPosition {
  marketId: string;
  liquidity?: {
    shares: number;
    price: number;
  };
  outcomes: Record<
    number,
    {
      shares: number;
      price: number;
      voidedWinningsToClaim: boolean;
      voidedWinningsClaimed: boolean;
    }
  >;
  claimStatus: {
    winningsToClaim: boolean;
    winningsClaimed: boolean;
    liquidityToClaim: boolean;
    liquidityClaimed: boolean;
    voidedWinningsToClaim: boolean;
    voidedWinningsClaimed: boolean;
  };
}

export type Portfolio = Record<string, PortfolioPosition>;

/**
 * Hook to fetch and manage user's portfolio
 */
export function usePortfolio() {
  const { address } = useAccount();
  const { predictionMarket, polkamarkets, isConnected } = usePolkamarkets();
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch user's portfolio
   */
  const fetchPortfolio = useCallback(async () => {
    if (!isConnected || !address) {
      setError('Wallet not connected');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Use wagmi address instead of polkamarkets.getAddress() to avoid wallet mismatch
      const portfolioData = await predictionMarket.getPortfolio({
        user: address,
      });

      setPortfolio(portfolioData as Portfolio);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch portfolio';
      setError(errorMessage);
      console.error('Portfolio fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [predictionMarket, polkamarkets, isConnected, address]);

  /**
   * Auto-fetch portfolio when wallet connects
   * Disabled for now - we'll fetch manually when needed
   */
  // useEffect(() => {
  //   if (isConnected && address) {
  //     fetchPortfolio();
  //   }
  // }, [isConnected, address, fetchPortfolio]);

  return {
    portfolio,
    fetchPortfolio,
    isLoading,
    error,
  };
}
