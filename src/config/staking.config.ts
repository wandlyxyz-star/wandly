/**
 * Staking Configuration
 * Centralized configuration for staking parameters
 * Update these values when deploying to mainnet
 */

export const STAKING_CONFIG = {
  // Network Configuration
  TESTNET_CHAIN_ID: 97,
  MAINNET_CHAIN_ID: 56,

  // Contract Addresses - BSC Testnet
  TESTNET: {
    STAKING_CONTRACT: "0xB4217fE562C348603026c7A6429186fAE751D5a1" as const,
    WAND_TOKEN: "0x59634a335bB035d9EB5Ccd51848f4a1a0c653b41" as const,
  },

  // Contract Addresses - BSC Mainnet
  MAINNET: {
    STAKING_CONTRACT: "0x4A34D85F93959E7bED8316047884254B275Ec52a" as const,
    WAND_TOKEN: "0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9" as const,
  },

  // Pool Parameters - Season 1
  SEASON_1: {
    // Pool Limits
    MAX_TOTAL_STAKED: 1_000_000, // Maximum TVL in $WAND
    TOTAL_REWARD_POOL: 28_000, // Total rewards in $WAND

    // Time Parameters
    LOCK_DURATION_DAYS: 30, // Lock period in days
    CAMPAIGN_DURATION_DAYS: 30, // Campaign duration in days

    // Token Display
    TOKEN_SYMBOL: "$WAND",
    TOKEN_DECIMALS: 18,
  },

  // UI Display Settings
  DISPLAY: {
    // Number formatting
    MAX_FRACTION_DIGITS_BALANCE: 2,
    MAX_FRACTION_DIGITS_REWARDS: 4,
    MAX_FRACTION_DIGITS_APY: 2,
    MAX_FRACTION_DIGITS_PERCENTAGE: 2,

    // Refresh intervals (in milliseconds)
    USER_DATA_REFRESH_INTERVAL: 5000, // 5 seconds
    STATS_REFRESH_INTERVAL: 10000, // 10 seconds
  },

  // Feature Flags
  FEATURES: {
    ENABLE_STAKING: true,
    ENABLE_HARVEST: true,
    ENABLE_WITHDRAW: true,
    SHOW_DEBUG_INFO: false, // Set to true for development
  },
} as const;

// Helper function to get contract addresses based on chain
export function getStakingContractAddresses(chainId: number | undefined) {
  const isTestnet = chainId === STAKING_CONFIG.TESTNET_CHAIN_ID;
  return isTestnet ? STAKING_CONFIG.TESTNET : STAKING_CONFIG.MAINNET;
}

// Helper to get current network name
export function getNetworkName(chainId: number | undefined): string {
  if (chainId === STAKING_CONFIG.TESTNET_CHAIN_ID) return "BSC Testnet";
  if (chainId === STAKING_CONFIG.MAINNET_CHAIN_ID) return "BSC Mainnet";
  return "Unknown Network";
}

// Helper to format token amounts
export function formatTokenAmount(
  amount: string | number,
  maxDecimals: number = STAKING_CONFIG.DISPLAY.MAX_FRACTION_DIGITS_BALANCE
): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return num.toLocaleString(undefined, { maximumFractionDigits: maxDecimals });
}
