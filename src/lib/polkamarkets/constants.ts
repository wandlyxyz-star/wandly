/**
 * Polkamarkets Contract Addresses for BNB Chain Mainnet
 * Source: Polkamarkets SDK Documentation
 */

export const POLKAMARKETS_CONTRACTS = {
  BNB_CHAIN_MAINNET: {
    PREDICTION_MARKET: '0x39E66eE6b2ddaf4DEfDEd3038E0162180dbeF340',
    PREDICTION_MARKET_QUERIER: '0xDeFb36c47754D2e37d44b8b8C647D4D643e03bAd',
    USDT: '0x55d398326f99059fF775485246999027B3197955',
  },
  BNB_CHAIN_TESTNET: {
    PREDICTION_MARKET: '0xb5625db4777262460589724693e6E0329',
    PREDICTION_MARKET_QUERIER: '0x289E3908ECDc3c8CcceC5b6801E758549',
    USDT: '0x49Ff827F0C8835ebd8109Cc3b51b80435c',
  },
} as const;

export const BNB_CHAIN_CONFIG = {
  chainId: 56, // BNB Chain Mainnet
  chainName: 'BNB Smart Chain',
  rpcUrl: 'https://bsc-dataseed.binance.org/',
  blockExplorerUrl: 'https://bscscan.com',
} as const;

export const BNB_TESTNET_CONFIG = {
  chainId: 97, // BNB Chain Testnet
  chainName: 'BNB Smart Chain Testnet',
  rpcUrl: 'https://data-seed-prebsc-1-s1.binance.org:8545/',
  blockExplorerUrl: 'https://testnet.bscscan.com',
} as const;

// Use mainnet by default
export const ACTIVE_NETWORK = 'BNB_CHAIN_MAINNET' as const;
export const ACTIVE_CONTRACTS = POLKAMARKETS_CONTRACTS[ACTIVE_NETWORK];
export const ACTIVE_CHAIN_CONFIG = BNB_CHAIN_CONFIG;
