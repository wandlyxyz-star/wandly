import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatUnits, parseUnits } from "viem";
import type { UserStakingInfo, PoolInfo, StakingStats, UserStakingData } from "../types";
import { STAKING_CONFIG, getStakingContractAddresses } from "@/config/staking.config";

// Helper function to get the correct contract addresses based on chain
function getContractAddresses(chainId: number | undefined) {
  const addresses = getStakingContractAddresses(chainId);
  return {
    stakingContract: addresses.STAKING_CONTRACT,
    wandToken: addresses.WAND_TOKEN,
  };
}

// Staking Contract ABI (Season 1 - Single Pool, 30 days)
const STAKING_ABI = [
  // Write functions
  {
    inputs: [{ name: "_amount", type: "uint256" }],
    name: "deposit",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "harvest",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "compound",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "_amount", type: "uint256" }],
    name: "withdraw",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  // View functions - Pool Info (single pool, no ID needed)
  {
    inputs: [],
    name: "poolInfo",
    outputs: [
      { name: "lastRewardTime", type: "uint256" },
      { name: "accRewardPerShare", type: "uint256" },
      { name: "totalStaked", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  // View functions - User Info
  {
    inputs: [{ name: "", type: "address" }],
    name: "userInfo",
    outputs: [
      { name: "amount", type: "uint256" },
      { name: "rewardDebt", type: "uint256" },
      { name: "depositTime", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "_user", type: "address" }],
    name: "pendingReward",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getAPY",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "_user", type: "address" }],
    name: "isUnlocked",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "_user", type: "address" }],
    name: "getUnlockTime",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getTVLFillPercentage",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getCampaignProgress",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getRewardBalance",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "paused",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "TOTAL_REWARD_POOL",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "MAX_TOTAL_STAKED",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "LOCK_DURATION",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "startTime",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "endTime",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

// ERC20 ABI for approve
const ERC20_ABI = [
  {
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

/**
 * Hook to get staking contract statistics
 */
export function useStakingStats() {
  const { chainId } = useAccount();
  const { stakingContract } = getContractAddresses(chainId);

  const { data: poolInfo, isError: poolError, isLoading: poolLoading } = useReadContract({
    address: stakingContract,
    abi: STAKING_ABI,
    functionName: "poolInfo",
    query: {
      retry: 2,
      retryDelay: 1000,
    },
  });

  const { data: apy } = useReadContract({
    address: stakingContract,
    abi: STAKING_ABI,
    functionName: "getAPY",
    query: {
      enabled: !!poolInfo,
      retry: 2,
    },
  });

  const { data: tvlFill } = useReadContract({
    address: stakingContract,
    abi: STAKING_ABI,
    functionName: "getTVLFillPercentage",
    query: {
      enabled: !!poolInfo,
      retry: 2,
    },
  });

  const { data: campaignProgress } = useReadContract({
    address: stakingContract,
    abi: STAKING_ABI,
    functionName: "getCampaignProgress",
    query: {
      enabled: !!poolInfo,
      retry: 2,
    },
  });

  const { data: rewardBalance } = useReadContract({
    address: stakingContract,
    abi: STAKING_ABI,
    functionName: "getRewardBalance",
    query: {
      enabled: !!poolInfo,
      retry: 2,
    },
  });

  const { data: isPaused } = useReadContract({
    address: stakingContract,
    abi: STAKING_ABI,
    functionName: "paused",
    query: {
      enabled: !!poolInfo,
      retry: 2,
    },
  });

  const { data: startTime } = useReadContract({
    address: stakingContract,
    abi: STAKING_ABI,
    functionName: "startTime",
    query: {
      enabled: !!poolInfo,
      retry: 2,
    },
  });

  const { data: endTime } = useReadContract({
    address: stakingContract,
    abi: STAKING_ABI,
    functionName: "endTime",
    query: {
      enabled: !!poolInfo,
      retry: 2,
    },
  });

  // Calculate time-based progress
  const now = Date.now();
  const start = startTime ? Number(startTime) * 1000 : now;
  const end = endTime ? Number(endTime) * 1000 : now;
  const totalDuration = end - start;
  const elapsed = now - start;
  const timeProgressPercentage = totalDuration > 0 ? Math.min(100, Math.max(0, (elapsed / totalDuration) * 100)) : 0;
  const daysRemaining = endTime ? Math.max(0, Math.ceil((Number(endTime) * 1000 - now) / (1000 * 60 * 60 * 24))) : 0;

  const stats: StakingStats | null = poolInfo
    ? {
        totalStaked: formatUnits(poolInfo[2], 18),
        currentAPY: Number(apy || 0n) / 100,
        tvlFillPercentage: Number(tvlFill || 0n) / 100,
        campaignProgress: Number(campaignProgress || 0n) / 100,
        rewardBalance: formatUnits(rewardBalance || 0n, 18),
        isPaused: isPaused || false,
        startTime: startTime ? new Date(Number(startTime) * 1000) : null,
        endTime: endTime ? new Date(Number(endTime) * 1000) : null,
        daysRemaining,
        timeProgressPercentage,
      }
    : null;

  return {
    stats,
    isLoading: poolLoading,
    isError: poolError
  };
}

/**
 * Hook to get user's staking data
 */
export function useUserStaking() {
  const { address, isConnected, chainId } = useAccount();
  const { stakingContract } = getContractAddresses(chainId);

  const { data: userInfo, refetch: refetchUserInfo } = useReadContract({
    address: stakingContract,
    abi: STAKING_ABI,
    functionName: "userInfo",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address && isConnected),
      refetchInterval: STAKING_CONFIG.DISPLAY.USER_DATA_REFRESH_INTERVAL,
    },
  });

  const { data: pendingRewards, refetch: refetchPending } = useReadContract({
    address: stakingContract,
    abi: STAKING_ABI,
    functionName: "pendingReward",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address && isConnected),
      refetchInterval: STAKING_CONFIG.DISPLAY.USER_DATA_REFRESH_INTERVAL,
    },
  });

  const { data: isUnlocked } = useReadContract({
    address: stakingContract,
    abi: STAKING_ABI,
    functionName: "isUnlocked",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address && isConnected),
    },
  });

  const { data: unlockTime } = useReadContract({
    address: stakingContract,
    abi: STAKING_ABI,
    functionName: "getUnlockTime",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address && isConnected),
    },
  });

  const { data: lockDuration } = useReadContract({
    address: stakingContract,
    abi: STAKING_ABI,
    functionName: "LOCK_DURATION",
    query: {
      enabled: Boolean(address && isConnected),
    },
  });

  const userData: UserStakingData | null =
    userInfo && address
      ? (() => {
          // Calculate unlock time: use contract value or fallback to depositTime + lockDuration
          const depositTime = userInfo[2]; // depositTime from userInfo
          let calculatedUnlockTime: Date | null = null;

          if (unlockTime && unlockTime > 0n) {
            calculatedUnlockTime = new Date(Number(unlockTime) * 1000);
          } else if (depositTime && depositTime > 0n && lockDuration) {
            calculatedUnlockTime = new Date((Number(depositTime) + Number(lockDuration)) * 1000);
          }

          const timeRemainingMs = calculatedUnlockTime
            ? Math.max(0, calculatedUnlockTime.getTime() - Date.now())
            : 0;

          const daysRemaining = Math.floor(timeRemainingMs / (1000 * 60 * 60 * 24));
          const hoursRemaining = Math.floor(timeRemainingMs / (1000 * 60 * 60));

          return {
            stakedAmount: formatUnits(userInfo[0], 18),
            stakedAmountRaw: userInfo[0],
            pendingRewards: formatUnits(pendingRewards || 0n, 18),
            pendingRewardsRaw: pendingRewards || 0n,
            unlockTime: calculatedUnlockTime,
            isUnlocked: isUnlocked || false,
            daysRemaining,
            hoursRemaining,
          };
        })()
      : null;

  return {
    userData,
    isLoading: !userInfo && isConnected,
    refetch: () => {
      refetchUserInfo();
      refetchPending();
    },
  };
}

/**
 * Hook to approve WAND tokens for staking
 */
export function useApproveStaking() {
  const { address, chainId } = useAccount();
  const { stakingContract, wandToken } = getContractAddresses(chainId);
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: wandToken,
    abi: ERC20_ABI,
    functionName: "allowance",
    args: address ? [address, stakingContract] : undefined,
    query: {
      enabled: Boolean(address),
    },
  });

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const approve = (amount: string) => {
    const amountWei = parseUnits(amount, 18);
    writeContract({
      address: wandToken,
      abi: ERC20_ABI,
      functionName: "approve",
      args: [stakingContract, amountWei],
    });
  };

  const isApproved = (amount: string) => {
    if (!allowance) return false;
    const amountWei = parseUnits(amount, 18);
    return allowance >= amountWei;
  };

  return {
    approve,
    isApproved,
    allowance,
    refetchAllowance,
    isPending: isPending || isConfirming,
    isSuccess: isConfirmed,
    error,
  };
}

/**
 * Hook to deposit (stake) WAND tokens
 */
export function useDeposit() {
  const { chainId } = useAccount();
  const { stakingContract } = getContractAddresses(chainId);
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const deposit = (amount: string) => {
    const amountWei = parseUnits(amount, 18);
    writeContract({
      address: stakingContract,
      abi: STAKING_ABI,
      functionName: "deposit",
      args: [amountWei],
    });
  };

  return {
    deposit,
    isPending: isPending || isConfirming,
    isSuccess: isConfirmed,
    error,
    hash,
  };
}

/**
 * Hook to harvest rewards
 */
export function useHarvest() {
  const { chainId } = useAccount();
  const { stakingContract } = getContractAddresses(chainId);
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const harvest = () => {
    writeContract({
      address: stakingContract,
      abi: STAKING_ABI,
      functionName: "harvest",
    });
  };

  return {
    harvest,
    isPending: isPending || isConfirming,
    isSuccess: isConfirmed,
    error,
    hash,
  };
}

/**
 * Hook to compound rewards (reinvest rewards into staking)
 */
export function useCompound() {
  const { chainId } = useAccount();
  const { stakingContract } = getContractAddresses(chainId);
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const compound = () => {
    writeContract({
      address: stakingContract,
      abi: STAKING_ABI,
      functionName: "compound",
    });
  };

  return {
    compound,
    isPending: isPending || isConfirming,
    isSuccess: isConfirmed,
    error,
    hash,
  };
}

/**
 * Hook to withdraw (unstake) WAND tokens
 */
export function useWithdraw() {
  const { chainId } = useAccount();
  const { stakingContract } = getContractAddresses(chainId);
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const withdraw = (amount: string) => {
    const amountWei = parseUnits(amount, 18);
    writeContract({
      address: stakingContract,
      abi: STAKING_ABI,
      functionName: "withdraw",
      args: [amountWei],
    });
  };

  return {
    withdraw,
    isPending: isPending || isConfirming,
    isSuccess: isConfirmed,
    error,
    hash,
  };
}

// Export contract addresses for use in other components (for backward compatibility)
export const STAKING_CONTRACT_ADDRESS = STAKING_CONFIG.MAINNET.STAKING_CONTRACT;
export const WAND_TOKEN_ADDRESS = STAKING_CONFIG.MAINNET.WAND_TOKEN;
