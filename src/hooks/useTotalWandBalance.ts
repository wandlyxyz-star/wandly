/**
 * Hook to get total WAND balance (wallet + staking)
 * Used for tier checking in arbitrage access
 */

import { useWandBalance } from "./useWandBalance";
import { useUserStaking } from "@/components/features/staking/hooks/useStaking";

export interface TotalWandBalance {
  totalBalance: number;
  walletBalance: number;
  stakedBalance: number;
  isLoading: boolean;
  refetch: () => void;
}

export function useTotalWandBalance(): TotalWandBalance {
  // Get wallet balance
  const {
    balance: walletBalance,
    isLoading: isWalletLoading,
    refetch: refetchWallet,
  } = useWandBalance();

  // Get staked balance
  const {
    userData,
    isLoading: isStakingLoading,
    refetch: refetchStaking,
  } = useUserStaking();

  // Parse staked amount (it's a string like "1000.50")
  const stakedBalance = userData?.stakedAmount
    ? parseFloat(userData.stakedAmount)
    : 0;

  // Calculate total
  const totalBalance = walletBalance + stakedBalance;

  // Loading if either is loading
  const isLoading = isWalletLoading || isStakingLoading;

  // Refetch both
  const refetch = () => {
    refetchWallet();
    refetchStaking();
  };

  return {
    totalBalance,
    walletBalance,
    stakedBalance,
    isLoading,
    refetch,
  };
}
