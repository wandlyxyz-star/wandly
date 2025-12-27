import { useState, useCallback } from 'react';
import { useAccount } from 'wagmi';
import { usePolkamarkets } from './usePolkamarkets';

export interface SellSharesParams {
  marketId: string;
  outcomeId: number;
  value: string;
  slippagePercent?: number; // Default 1%
}

/**
 * Hook to sell prediction market shares
 */
export function useSellShares() {
  const { address } = useAccount();
  const { predictionMarket, polkamarkets, isConnected } = usePolkamarkets();
  const [isSelling, setIsSelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Calculate maximum shares to sell (for slippage protection)
   */
  const calcSellAmount = useCallback(
    async (params: SellSharesParams): Promise<string | null> => {
      const { marketId, outcomeId, value } = params;

      try {
        const maxShares = await predictionMarket.calcSellAmount({
          marketId,
          outcomeId,
          value,
        });

        return maxShares;
      } catch (err) {
        console.error('Calculate sell amount error:', err);
        return null;
      }
    },
    [predictionMarket]
  );

  /**
   * Sell shares
   */
  const sellShares = useCallback(
    async (params: SellSharesParams): Promise<boolean> => {
      if (!isConnected || !address) {
        setError('Wallet not connected');
        return false;
      }

      const { marketId, outcomeId, value } = params;

      setIsSelling(true);
      setError(null);

      try {
        // Login to polkamarkets (triggers wallet connection if needed)
        if (!polkamarkets) {
          throw new Error('Polkamarkets SDK not initialized');
        }
        await polkamarkets.login();

        // Calculate maximum shares for slippage protection
        const maxShares = await calcSellAmount(params);
        if (!maxShares) {
          throw new Error('Failed to calculate sell amount');
        }

        console.log('💰 Selling shares:', {
          marketId,
          outcomeId,
          value,
          maxShares,
          userAddress: address,
        });

        // Execute sell transaction with transaction options
        // Use wagmi address to ensure consistency
        await predictionMarket.sell(
          {
            marketId,
            outcomeId,
            value,
            maxOutcomeSharesToSell: maxShares,
          },
          {
            from: address, // Use wagmi address instead of polkamarkets.getAddress()
          }
        );

        console.log('✅ Sell successful');
        return true;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Sell transaction failed';
        setError(errorMessage);
        console.error('Sell shares error:', err);
        return false;
      } finally {
        setIsSelling(false);
      }
    },
    [predictionMarket, polkamarkets, isConnected, address, calcSellAmount]
  );

  return {
    sellShares,
    calcSellAmount,
    isSelling,
    error,
  };
}
