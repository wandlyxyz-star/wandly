import { useState, useCallback } from 'react';
import { useAccount } from 'wagmi';
import { usePolkamarkets } from './usePolkamarkets';
import { ACTIVE_CONTRACTS } from '@/lib/polkamarkets';

/**
 * Hook to handle ERC20 token approval for trading
 */
export function useApproval() {
  const { address } = useAccount();
  const { erc20, polkamarkets, isConnected } = usePolkamarkets();
  const [isApproving, setIsApproving] = useState(false);
  const [isCheckingApproval, setIsCheckingApproval] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Check if user has approved enough tokens
   */
  const checkApproval = useCallback(
    async (amount: string): Promise<boolean> => {
      console.log('🔍 [checkApproval] Function called with amount:', amount);
      console.log('🔍 [checkApproval] State:', {
        isConnected,
        hasAddress: !!address,
        hasPolkamarkets: !!polkamarkets,
        hasErc20: !!erc20,
      });

      if (!isConnected || !address) {
        const msg = 'Wallet not connected';
        console.error('❌ [checkApproval]', msg);
        setError(msg);
        return false;
      }

      if (!polkamarkets || !erc20) {
        const msg = 'Polkamarkets SDK not initialized. Please make sure MetaMask is installed and connected to BNB Chain.';
        console.error('❌ [checkApproval] SDK not initialized:', {
          polkamarkets: !!polkamarkets,
          erc20: !!erc20,
        });
        setError(msg);
        return false;
      }

      setIsCheckingApproval(true);
      setError(null);

      try {
        console.log('🔍 [checkApproval] Calling erc20.isApproved() with:', {
          address,
          amount,
          spenderAddress: ACTIVE_CONTRACTS.PREDICTION_MARKET,
        });

        // Use wagmi address instead of polkamarkets.getAddress() to avoid wallet mismatch
        const isApproved = await erc20.isApproved({
          address,
          amount,
          spenderAddress: ACTIVE_CONTRACTS.PREDICTION_MARKET,
        });

        console.log('🔍 [checkApproval] Result:', isApproved);
        return isApproved;
      } catch (err) {
        console.error('❌ [checkApproval] Error caught:', err);
        console.error('❌ [checkApproval] Error details:', {
          name: err instanceof Error ? err.name : typeof err,
          message: err instanceof Error ? err.message : String(err),
          stack: err instanceof Error ? err.stack : undefined,
        });

        const errorMessage = err instanceof Error ? err.message : 'Failed to check approval';
        setError(errorMessage);
        console.error('Approval check error:', err);
        return false;
      } finally {
        setIsCheckingApproval(false);
      }
    },
    [erc20, polkamarkets, isConnected, address]
  );

  /**
   * Approve tokens for trading
   */
  const approve = useCallback(
    async (amount: string): Promise<boolean> => {
      console.log('🔐 [approve] Function called with amount:', amount);
      console.log('🔐 [approve] State:', {
        isConnected,
        hasAddress: !!address,
        hasPolkamarkets: !!polkamarkets,
        hasErc20: !!erc20,
      });

      if (!isConnected || !address) {
        const msg = 'Wallet not connected';
        console.error('❌ [approve]', msg);
        setError(msg);
        return false;
      }

      if (!polkamarkets || !erc20) {
        const msg = 'Polkamarkets SDK not initialized. Please make sure MetaMask is installed and connected to BNB Chain.';
        console.error('❌ [approve] SDK not initialized:', {
          polkamarkets: !!polkamarkets,
          erc20: !!erc20,
          erc20Type: erc20 ? typeof erc20 : 'undefined',
          erc20Keys: erc20 ? Object.keys(erc20).slice(0, 10) : [],
        });
        setError(msg);
        return false;
      }

      setIsApproving(true);
      setError(null);

      try {
        console.log('🔐 [approve] Calling polkamarkets.login()...');
        await polkamarkets.login();
        console.log('✅ [approve] Login successful');

        console.log('🔐 [approve] Preparing approval with params:', {
          userAddress: address,
          amount,
          spenderAddress: ACTIVE_CONTRACTS.PREDICTION_MARKET,
          tokenAddress: erc20.params?.contractAddress || 'unknown',
        });

        console.log('🔐 [approve] ERC20 contract methods:', {
          hasApprove: typeof erc20.approve === 'function',
          hasIsApproved: typeof erc20.isApproved === 'function',
          erc20Methods: Object.keys(erc20).filter(k => typeof erc20[k] === 'function').slice(0, 10),
        });

        // Call approve with both params and transaction options
        // Use wagmi address to ensure consistency
        console.log('🔐 [approve] Calling erc20.approve()...');
        const result = await erc20.approve(
          {
            address,
            amount,
            spenderAddress: ACTIVE_CONTRACTS.PREDICTION_MARKET,
          },
          {
            from: address, // Use wagmi address instead of polkamarkets.getAddress()
          }
        );

        console.log('✅ [approve] Approval transaction result:', result);
        console.log('✅ Approval successful');
        return true;
      } catch (err) {
        console.error('❌ [approve] Error caught:', err);
        console.error('❌ [approve] Error details:', {
          name: err instanceof Error ? err.name : typeof err,
          message: err instanceof Error ? err.message : String(err),
          stack: err instanceof Error ? err.stack : undefined,
        });

        let errorMessage = err instanceof Error ? err.message : 'Approval failed';

        // Check for common error patterns and provide helpful messages
        if (errorMessage.includes('insufficient') && errorMessage.toLowerCase().includes('balance')) {
          errorMessage = '❌ Insufficient BNB for gas fees. Please add BNB to your wallet to pay for the approval transaction.';
        } else if (errorMessage.includes('Simulation Failed')) {
          errorMessage = '❌ Approval simulation failed. You may need more BNB for gas fees.';
        } else if (errorMessage.includes('User denied') || errorMessage.includes('User rejected')) {
          errorMessage = '❌ Approval cancelled by user.';
        }

        setError(errorMessage);
        console.error('Approval error:', err);
        return false;
      } finally {
        console.log('🔐 [approve] Setting isApproving to false');
        setIsApproving(false);
      }
    },
    [erc20, polkamarkets, isConnected, address]
  );

  return {
    checkApproval,
    approve,
    isApproving,
    isCheckingApproval,
    error,
  };
}
