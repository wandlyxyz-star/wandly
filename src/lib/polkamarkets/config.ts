import { ACTIVE_CHAIN_CONFIG, ACTIVE_CONTRACTS } from './constants';

/**
 * Polkamarkets SDK Configuration
 */
export const polkamarketsConfig = {
  // Web3 Provider - RPC endpoint for BNB Chain
  web3Provider: ACTIVE_CHAIN_CONFIG.rpcUrl,

  // Events Provider (optional) - can use same as web3Provider
  web3EventsProvider: ACTIVE_CHAIN_CONFIG.rpcUrl,

  // Prediction Market Contract Address
  predictionMarketAddress: ACTIVE_CONTRACTS.PREDICTION_MARKET,

  // Querier Contract Address (for batch reads)
  querierContractAddress: ACTIVE_CONTRACTS.PREDICTION_MARKET_QUERIER,

  // ERC20 Token Address (USDT for BNB Chain)
  erc20TokenAddress: ACTIVE_CONTRACTS.USDT,

  // Chain Configuration
  chainId: ACTIVE_CHAIN_CONFIG.chainId,
  chainName: ACTIVE_CHAIN_CONFIG.chainName,
  blockExplorerUrl: ACTIVE_CHAIN_CONFIG.blockExplorerUrl,
} as const;

export type PolkamarketsConfig = typeof polkamarketsConfig;
