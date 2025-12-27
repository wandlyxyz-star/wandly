/**
 * Myriad Protocol API Types
 * Based on API v2: https://api-v2.myriadprotocol.com
 */

// ============================================================================
// API Response Types
// ============================================================================

export interface MyriadApiResponse<T> {
  data: T;
  pagination?: MyriadPagination;
}

export interface MyriadPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// ============================================================================
// Market Types
// ============================================================================

export interface MyriadMarket {
  id: number;
  networkId: number;
  slug: string;
  title: string;
  description: string;
  publishedAt: string; // ISO timestamp
  expiresAt: string; // ISO timestamp
  fees: MyriadFees;
  state: 'open' | 'resolved' | 'closed' | 'canceled';
  topics: string[]; // e.g., ["Crypto", "Culture", "Sports"]
  resolutionSource: string; // URL
  resolutionTitle: string; // e.g., "Binance", "White House"
  token: MyriadToken;
  imageUrl: string | null;
  liquidity: number;
  liquidityPrice: number;
  volume: number;
  volume24h: number;
  shares: number;
  outcomes: MyriadOutcome[];
}

export interface MyriadFees {
  buy: {
    fee: number;
    treasury_fee: number;
    distributor_fee: number;
  };
  sell: {
    fee: number;
    treasury_fee: number;
    distributor_fee: number;
  };
  treasury: string; // Address
  distributor: string; // Address
}

export interface MyriadToken {
  name: string; // e.g., "Tether USD"
  address: string; // Contract address
  symbol: string; // e.g., "USDT"
  decimals: number; // e.g., 18
}

export interface MyriadOutcome {
  id: number;
  title: string; // e.g., "Yes", "No", or specific outcome
  shares: number;
  sharesHeld: number;
  price: number; // Current price (0-1)
  closingPrice: number | null; // Final price if resolved
  priceChange24h: number; // 24h price change as decimal
  imageUrl: string | null;
}

// ============================================================================
// Query Parameters
// ============================================================================

export interface MyriadMarketsParams {
  network_id?: number; // 56 for BNB Chain
  state?: 'open' | 'resolved' | 'closed';
  topics?: string; // Comma-separated or single topic
  limit?: number; // Max results to return
  page?: number; // Page number for pagination
  offset?: number; // Offset for pagination
  slug?: string; // Specific market slug
  id?: number; // Specific market ID
}

// ============================================================================
// Transformed Types for Competition
// ============================================================================

/**
 * Market data transformed for competition dashboard
 */
export interface CompetitionMarket {
  id: string; // Market ID as string for consistency
  title: string;
  description: string;
  imageUrl: string | null;
  category: string; // First topic
  topics: string[];

  // Status
  state: 'open' | 'resolved' | 'closed' | 'canceled';
  publishedAt: Date;
  expiresAt: Date;

  // Trading data
  volume: number;
  volume24h: number;
  liquidity: number;

  // Outcomes
  outcomes: CompetitionOutcome[];

  // Token info
  token: {
    symbol: string;
    address: string;
    decimals: number;
  };

  // Resolution
  resolutionSource: string;
  resolutionTitle: string;
}

export interface CompetitionOutcome {
  id: number;
  title: string;
  price: number; // 0-1
  priceChange24h: number;
  shares: number;
  imageUrl: string | null;
}

/**
 * User position on Myriad (from on-chain or API if available)
 */
export interface MyriadPosition {
  marketId: number;
  marketTitle: string;
  marketSlug: string;
  outcomeId: number;
  outcomeTitle: string;
  shares: number; // Amount of shares held
  averagePrice: number; // Average entry price
  currentPrice: number; // Current outcome price
  unrealizedPnl: number; // Current P&L
  unrealizedPnlPercent: number; // P&L percentage
  createdAt: number; // Timestamp
  updatedAt: number; // Timestamp
}

/**
 * User trade on Myriad
 */
export interface MyriadTrade {
  id: string;
  marketId: number;
  marketTitle: string;
  outcomeId: number;
  outcomeTitle: string;
  type: 'buy' | 'sell';
  shares: number;
  price: number;
  amount: number; // Total value in tokens
  fee: number;
  timestamp: number;
  txHash: string;
}

// ============================================================================
// Network Configuration
// ============================================================================

export const MYRIAD_NETWORKS = {
  BNB: 56,
  ABSTRACT: 2741,
} as const;

export type MyriadNetworkId = typeof MYRIAD_NETWORKS[keyof typeof MYRIAD_NETWORKS];

// ============================================================================
// User Portfolio & Events Types
// ============================================================================

/**
 * User portfolio position from GET /users/:address/portfolio
 * ACTUAL API RESPONSE (verified 2025-01-15)
 */
export interface MyriadPortfolioPosition {
  marketId: number;
  marketSlug: string;
  marketTitle: string;
  networkId: number;
  outcomeId: number;
  outcomeTitle: string;
  shares: number; // Number of shares held
  price: number; // Current market price (0-1 range)
  value: number; // Current value of position (shares × price)
  profit: number; // Unrealized profit/loss in tokens
  roi: number; // Return on investment as decimal (e.g., -0.0627 = -6.27%)
  token: string; // Token contract address
  winningsClaimed: boolean;
  winningsToClaim: boolean;

  // Computed fields (not in API response)
  averagePrice?: number; // Calculated: price / (1 + roi)
  invested?: number; // Calculated: value - profit
}

/**
 * User event/trade from GET /users/:address/events
 */
export interface MyriadUserEvent {
  id: string;
  type: 'buy' | 'sell' | 'add_liquidity' | 'remove_liquidity' | 'claim';
  marketId: number;
  marketSlug: string;
  marketTitle: string;
  outcomeId?: number; // Only for buy/sell
  outcomeTitle?: string;
  shares?: number; // For buy/sell
  price?: number; // Execution price
  amount: number; // Total value in tokens
  fee?: number; // Transaction fee
  tokenSymbol: string; // e.g., "USDT"
  timestamp: string; // ISO timestamp
  txHash: string; // Transaction hash
  blockNumber: number;
}

/**
 * Params for portfolio endpoint
 */
export interface MyriadPortfolioParams {
  network_id?: number;
  state?: 'open' | 'resolved' | 'closed';
  page?: number;
  limit?: number;
}

/**
 * Params for events endpoint
 */
export interface MyriadEventsParams {
  network_id?: number;
  type?: 'buy' | 'sell' | 'add_liquidity' | 'remove_liquidity' | 'claim';
  marketId?: number;
  page?: number;
  limit?: number;
  startTime?: string; // ISO timestamp
  endTime?: string; // ISO timestamp
}
