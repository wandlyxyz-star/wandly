import type { MyriadPortfolioPosition, MyriadUserEvent } from '@/types/myriad';
import type { UserCompetitionStats, LeaderboardEntry } from '../types';

/**
 * Calculate user competition statistics from Myriad API data
 */
export function calculateUserStats(
  positions: MyriadPortfolioPosition[],
  trades: MyriadUserEvent[],
  startingBalance: number = 1000, // Default starting balance in USDC
  competitionStartDate?: Date
): UserCompetitionStats {
  // Filter trades after competition start
  const competitionTrades = competitionStartDate
    ? trades.filter(t => new Date(t.timestamp) >= competitionStartDate)
    : trades;

  // Calculate total PNL from positions
  const totalUnrealizedPnl = positions.reduce((sum, pos) => {
    return sum + (pos.profit || 0);
  }, 0);

  // Calculate total invested capital from trades
  const totalInvested = competitionTrades.reduce((sum, trade) => {
    if (trade.type === 'buy') {
      return sum + (trade.amount || 0);
    }
    return sum;
  }, 0);

  // Calculate realized PNL from closed trades
  const realizedPnl = competitionTrades.reduce((sum, trade, idx, arr) => {
    // Simple approximation: SELL trades generate profit/loss
    if (trade.type === 'sell') {
      const amount = trade.amount || 0;
      const fee = trade.fee || 0;
      return sum + (amount - fee);
    }
    return sum;
  }, 0) - totalInvested;

  // Total PNL = realized + unrealized
  const totalPnl = realizedPnl + totalUnrealizedPnl;

  // Current balance = starting + PNL
  const currentBalance = startingBalance + totalPnl;

  // PNL percentage
  const pnlPercentage = (totalPnl / startingBalance) * 100;

  // Calculate win rate
  const buyTrades = competitionTrades.filter(t => t.type === 'buy');
  const sellTrades = competitionTrades.filter(t => t.type === 'sell');

  // Simplified win rate: count profitable closed positions
  let winningTrades = 0;
  let losingTrades = 0;

  // Match buy/sell pairs to determine wins/losses
  const tradePairs = new Map<string, { buys: MyriadUserEvent[]; sells: MyriadUserEvent[] }>();

  competitionTrades.forEach(trade => {
    const key = trade.marketId.toString();
    if (!tradePairs.has(key)) {
      tradePairs.set(key, { buys: [], sells: [] });
    }

    const pair = tradePairs.get(key)!;
    if (trade.type === 'buy') {
      pair.buys.push(trade);
    } else if (trade.type === 'sell') {
      pair.sells.push(trade);
    }
  });

  // Calculate wins/losses from completed pairs
  tradePairs.forEach((pair) => {
    const totalBuyAmount = pair.buys.reduce((sum, t) => sum + (t.amount || 0), 0);
    const totalSellAmount = pair.sells.reduce((sum, t) => sum + (t.amount || 0), 0);

    if (pair.sells.length > 0) {
      if (totalSellAmount > totalBuyAmount) {
        winningTrades++;
      } else {
        losingTrades++;
      }
    }
  });

  const totalCompletedTrades = winningTrades + losingTrades;
  const winRate = totalCompletedTrades > 0 ? (winningTrades / totalCompletedTrades) * 100 : 0;

  // Calculate total volume
  const totalVolume = competitionTrades.reduce((sum, trade) => {
    return sum + (trade.amount || 0);
  }, 0);

  // Find last trade date
  const lastTrade = competitionTrades.length > 0
    ? competitionTrades.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0]
    : null;

  return {
    is_registered: true,
    registered_at: competitionStartDate?.toISOString(),
    pnl_total: totalPnl,
    pnl_percentage: pnlPercentage,
    starting_balance: startingBalance,
    current_balance: currentBalance,
    total_trades: competitionTrades.length,
    winning_trades: winningTrades,
    losing_trades: losingTrades,
    win_rate: winRate,
    open_positions: positions.length,
    total_volume: totalVolume,
    last_trade_at: lastTrade ? lastTrade.timestamp : undefined,
    total_participants: 0, // Will be set by leaderboard calculation
  };
}

/**
 * Calculate leaderboard from multiple users' data
 */
export function calculateLeaderboard(
  usersData: Map<string, { stats: UserCompetitionStats; address: string }>,
  type: 'pnl_total' | 'pnl_percentage'
): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = Array.from(usersData.entries()).map(([address, data]) => {
    return {
      rank: 0, // Will be set after sorting
      address: address,
      pnl_total: data.stats.pnl_total,
      pnl_percentage: data.stats.pnl_percentage,
      starting_balance: data.stats.starting_balance,
      current_balance: data.stats.current_balance,
      total_trades: data.stats.total_trades,
      winning_trades: data.stats.winning_trades,
      losing_trades: data.stats.losing_trades,
      win_rate: data.stats.win_rate,
      joined_at: data.stats.registered_at || new Date().toISOString(),
      last_trade_at: data.stats.last_trade_at,
      total_volume: data.stats.total_volume,
      biggest_win: 0, // TODO: Calculate from trades
      biggest_loss: 0, // TODO: Calculate from trades
      avg_trade_size: data.stats.total_trades > 0 ? data.stats.total_volume / data.stats.total_trades : 0,
    };
  });

  // Sort by selected metric
  entries.sort((a, b) => {
    if (type === 'pnl_total') {
      return b.pnl_total - a.pnl_total;
    } else {
      return b.pnl_percentage - a.pnl_percentage;
    }
  });

  // Assign ranks
  entries.forEach((entry, index) => {
    entry.rank = index + 1;
  });

  return entries;
}

/**
 * Format address to shortened version
 */
export function formatAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Format number to currency
 */
export function formatCurrency(amount: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals: number = 2): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
}

/**
 * Parse amount (usually in wei or string format)
 */
export function parseAmount(amount: string | number, decimals: number = 18): number {
  try {
    const value = typeof amount === 'string' ? parseFloat(amount) : amount;
    // If the value seems to be in wei (very large number), convert it
    if (value > 1e15) {
      return value / Math.pow(10, decimals);
    }
    return value;
  } catch {
    return 0;
  }
}
