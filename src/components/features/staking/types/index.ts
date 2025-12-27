export interface UserStakingInfo {
  amount: bigint;
  depositTime: bigint;
  rewardDebt: bigint;
  unlockTime: bigint;
}

export interface PoolInfo {
  totalStaked: bigint;
  accRewardPerShare: bigint;
  lastRewardTime: bigint;
}

export interface StakingStats {
  totalStaked: string;
  currentAPY: number;
  tvlFillPercentage: number;
  campaignProgress: number;
  rewardBalance: string;
  isPaused: boolean;
  startTime: Date | null;
  endTime: Date | null;
  daysRemaining: number;
  timeProgressPercentage: number;
}

export interface UserStakingData {
  stakedAmount: string;
  stakedAmountRaw: bigint;
  pendingRewards: string;
  pendingRewardsRaw: bigint;
  unlockTime: Date | null;
  isUnlocked: boolean;
  daysRemaining: number;
  hoursRemaining: number;
}
