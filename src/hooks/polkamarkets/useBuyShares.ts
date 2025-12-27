import { useState, useCallback } from 'react';
import { useAccount } from 'wagmi';
import { usePolkamarkets } from './usePolkamarkets';

export interface BuySharesParams {
  marketId: string;
  outcomeId: number;
  value: string;
  slippagePercent?: number; // Default 5%
}

/**
 * Hook to buy prediction market shares
 */
export function useBuyShares() {
  const { address } = useAccount();
  const { predictionMarket, polkamarkets, isConnected } = usePolkamarkets();
  const [isBuying, setIsBuying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Calculate minimum shares to buy (for slippage protection)
   */
  const calcBuyAmount = useCallback(
    async (params: BuySharesParams): Promise<string | null> => {
      const { marketId, outcomeId, value, slippagePercent = 5 } = params;

      try {
        const expectedShares = await predictionMarket.calcBuyAmount({
          marketId,
          outcomeId,
          value,
        });

        // Apply slippage protection (reduce expected shares by slippage %)
        const slippageMultiplier = (100 - slippagePercent) / 100;
        const minShares = (parseFloat(expectedShares) * slippageMultiplier).toString();

        console.log('📊 Slippage calculation:', {
          expectedShares,
          slippagePercent,
          minShares,
        });

        return minShares;
      } catch (err) {
        console.error('Calculate buy amount error:', err);
        return null;
      }
    },
    [predictionMarket]
  );

  /**
   * Buy shares
   */
  const buyShares = useCallback(
    async (params: BuySharesParams): Promise<boolean> => {
      if (!isConnected || !address) {
        setError('Wallet not connected');
        return false;
      }

      const { marketId, outcomeId, value } = params;

      setIsBuying(true);
      setError(null);

      try {
        // Login to polkamarkets (triggers wallet connection if needed)
        if (!polkamarkets) {
          throw new Error('Polkamarkets SDK not initialized');
        }
        await polkamarkets.login();

        // Verify MetaMask account matches wagmi
        if (typeof window !== 'undefined' && window.ethereum) {
          const accounts = await window.ethereum.request({
            method: 'eth_accounts',
          }) as string[];

          if (accounts[0]?.toLowerCase() !== address.toLowerCase()) {
            throw new Error(
              `Please switch to the correct account in MetaMask. Expected: ${address}, but MetaMask is using: ${accounts[0]}`
            );
          }
        }

        // Check USDT balance before buying
        console.log('💰 Checking USDT balance and allowance...');

        // Calculate minimum shares for slippage protection
        const minShares = await calcBuyAmount(params);
        if (!minShares) {
          throw new Error('Failed to calculate buy amount');
        }

        console.log('📊 Buy calculation:', {
          value: value,
          minShares: minShares,
          slippage: params.slippagePercent || 5,
        });

        console.log('🛒 Buying shares:', {
          marketId,
          outcomeId,
          value,
          minShares,
          userAddress: address,
          metamaskAccount: (typeof window !== 'undefined' && window.ethereum)
            ? await window.ethereum.request({ method: 'eth_accounts' })
            : null,
        });

        // Execute buy transaction
        // Pass the from address explicitly
        await predictionMarket.buy({
          marketId,
          outcomeId,
          value,
          minOutcomeSharesToBuy: minShares,
          from: address, // Specify the wallet address for the transaction
        });

        console.log('✅ Buy successful');
        return true;
      } catch (err) {
        let errorMessage = err instanceof Error ? err.message : 'Buy transaction failed';

        // Check for common error patterns and provide helpful messages
        if (errorMessage.includes('reverted by the EVM') || errorMessage.includes('s<m')) {
          errorMessage = '❌ Transaction reverted due to slippage protection (s<m error).\n' +
            'The price moved and you would receive fewer shares than expected.\n' +
            'Try again - slippage tolerance is now set to 5%.';
        } else if (errorMessage.includes('insufficient') && errorMessage.toLowerCase().includes('balance')) {
          errorMessage = '❌ Insufficient BNB for gas fees. Please add BNB to your wallet to pay for transaction fees.';
        } else if (errorMessage.includes('Simulation Failed')) {
          errorMessage = '❌ Transaction simulation failed. You may need more BNB for gas fees, or check your USDT balance.';
        } else if (errorMessage.includes('User denied') || errorMessage.includes('User rejected')) {
          errorMessage = '❌ Transaction cancelled by user.';
        }

        setError(errorMessage);
        console.error('Buy shares error:', err);
        return false;
      } finally {
        setIsBuying(false);
      }
    },
    [predictionMarket, polkamarkets, isConnected, address, calcBuyAmount]
  );

  return {
    buyShares,
    calcBuyAmount,
    isBuying,
    error,
  };
}
