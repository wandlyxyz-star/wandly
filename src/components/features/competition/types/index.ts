// Competition data types

export interface Competition {
  id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  prize_pool: number; // USDC
  prize_currency: string;
  status: 'upcoming' | 'active' | 'ended';
  total_participants: number;
  total_trades: number;
  total_volume: number;
}

export interface LeaderboardEntry {
  rank: number;
  address: string;
  display_name?: string;
  avatar?: string;

  // Performance metrics
  pnl_total: number; // Total PNL in USDC
  pnl_percentage: number; // % profit
  starting_balance: number;
  current_balance: number;

  // Trading activity
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  win_rate: number; // Percentage

  // Timing
  joined_at: string;
  last_trade_at?: string;

  // Additional stats
  total_volume: number;
  biggest_win: number;
  biggest_loss: number;
  avg_trade_size: number;
}

export interface UserCompetitionStats {
  is_registered: boolean;
  registered_at?: string;

  // Current standings
  rank_by_pnl?: number;
  rank_by_percentage?: number;
  total_participants: number;

  // Performance metrics
  pnl_total: number;
  pnl_percentage: number;
  starting_balance: number;
  current_balance: number;

  // Trading activity
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  win_rate: number;

  // Recent activity
  last_trade_at?: string;
  open_positions: number;

  // Volume
  total_volume: number;
}

export interface CompetitionFilters {
  leaderboard_type: 'pnl_total' | 'pnl_percentage';
  min_trades?: number;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface LeaderboardResponse {
  competition: Competition;
  entries: LeaderboardEntry[];
  user_stats?: UserCompetitionStats;
  total_count: number;
  filters: CompetitionFilters;
}

export interface RegistrationResponse {
  success: boolean;
  message: string;
  registered_at: string;
  competition_id: string;
}

// Share to Twitter types
export interface ShareData {
  rank_pnl?: number;
  rank_percentage?: number;
  pnl_total: number;
  pnl_percentage: number;
  total_trades: number;
  win_rate: number;
  competition_title: string;
}

export type LeaderboardType = 'pnl_total' | 'pnl_percentage';
