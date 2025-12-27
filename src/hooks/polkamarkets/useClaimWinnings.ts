import { useState, useCallback } from 'react';
import { useAccount } from 'wagmi';
import { usePolkamarkets } from './usePolkamarkets';

/**
 * Hook to claim winnings from resolved markets
 */
export function useClaimWinnings() {
  const { address } = useAccount();
  const { predictionMarket, polkamarkets, isConnected } = usePolkamarkets();
  const [isClaiming, setIsClaiming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Claim winnings from a resolved market
   */
  const claimWinnings = useCallback(
    async (marketId: string): Promise<boolean> => {
      if (!isConnected || !address) {
        setError('Wallet not connected');
        return false;
      }

      setIsClaiming(true);
      setError(null);

      try {
        if (!polkamarkets) {
          throw new Error('Polkamarkets SDK not initialized');
        }
        await polkamarkets.login();

        await predictionMarket.claimWinnings({
          marketId,
          wrapped: true, // Using USDT (wrapped)
        });

        return true;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Claim winnings failed';
        setError(errorMessage);
        console.error('Claim winnings error:', err);
        return false;
      } finally {
        setIsClaiming(false);
      }
    },
    [predictionMarket, polkamarkets, isConnected, address]
  );

  /**
   * Claim voided shares (if market was canceled)
   */
  const claimVoidedShares = useCallback(
    async (marketId: string, outcomeId: number): Promise<boolean> => {
      if (!isConnected || !address) {
        setError('Wallet not connected');
        return false;
      }

      setIsClaiming(true);
      setError(null);

      try {
        if (!polkamarkets) {
          throw new Error('Polkamarkets SDK not initialized');
        }
        await polkamarkets.login();

        await predictionMarket.claimVoidedOutcomeShares({
          marketId,
          outcomeId,
          wrapped: true, // Using USDT (wrapped)
        });

        return true;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Claim voided shares failed';
        setError(errorMessage);
        console.error('Claim voided shares error:', err);
        return false;
      } finally {
        setIsClaiming(false);
      }
    },
    [predictionMarket, polkamarkets, isConnected, address]
  );

  return {
    claimWinnings,
    claimVoidedShares,
    isClaiming,
    error,
  };
}
