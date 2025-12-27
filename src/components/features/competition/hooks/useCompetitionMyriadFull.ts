import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAccount } from 'wagmi';
import { myriadClient } from '@/lib/api/myriadClient';
import type {
  Competition,
  UserCompetitionStats,
  CompetitionFilters,
} from '../types';

// Competition configuration for BNB Prediction Championship
const MYRIAD_COMPETITION_CONFIG: Competition = {
  id: 'bnb-championship-001',
  title: 'BNB Prediction Championship',
  description: 'Compete in prediction markets on BNB Chain and win prizes',
  start_date: '2025-01-15T00:00:00Z',
  end_date: '2025-12-31T23:59:59Z',
  prize_pool: 5000,
  prize_currency: 'USDT',
  status: 'active',
  total_participants: 0,
  total_trades: 0,
  total_volume: 0,
};

// Local storage for participants (temporary solution until on-chain integration)
const PARTICIPANTS_KEY = 'myriad_competition_participants';
const USER_TRADES_KEY = 'myriad_user_trades';

interface Participant {
  address: string;
  registered_at: string;
  starting_balance: number;
  signature?: string;  // Wallet signature as proof of registration
  message?: string;    // Message that was signed
}

interface UserTrade {
  marketId: string;
  marketTitle: string;
  outcomeId: number;
  outcomeTitle: string;
  type: 'buy' | 'sell';
  shares: number;
  price: number;
  amount: number;
  timestamp: number;
  txHash?: string;
}

// Helper functions
function getParticipants(): Participant[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(PARTICIPANTS_KEY);
  return data ? JSON.parse(data) : [];
}

function saveParticipants(participants: Participant[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PARTICIPANTS_KEY, JSON.stringify(participants));
}

function isParticipant(address: string): Participant | null {
  const participants = getParticipants();
  return participants.find(p => p.address.toLowerCase() === address.toLowerCase()) || null;
}

function addParticipant(address: string, startingBalance: number = 1000) {
  const participants = getParticipants();
  const newParticipant: Participant = {
    address: address.toLowerCase(),
    registered_at: new Date().toISOString(),
    starting_balance: startingBalance,
  };
  participants.push(newParticipant);
  saveParticipants(participants);
  return newParticipant;
}

function getUserTrades(address: string): UserTrade[] {
  if (typeof window === 'undefined') return [];
  const key = `${USER_TRADES_KEY}_${address.toLowerCase()}`;
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

/**
 * Hook to get current competition data
 */
export function useMyriadCompetition() {
  return useQuery<Competition>({
    queryKey: ['myriad-competition', 'current'],
    queryFn: async () => {
      const participants = getParticipants();

      // Calculate competition stats from ALL participants
      let totalTrades = 0;
      let totalVolume = 0;

      // Sum up stats from all participants
      for (const participant of participants) {
        try {
          const userStats = await myriadClient.getUserStats(participant.address);
          totalTrades += userStats.totalTrades;
          totalVolume += userStats.totalVolume;
        } catch (error) {
          console.error(`Error fetching stats for ${participant.address}:`, error);
        }
      }

      return {
        ...MYRIAD_COMPETITION_CONFIG,
        total_participants: participants.length,
        total_trades: totalTrades,
        total_volume: totalVolume,
      };
    },
    enabled: typeof window !== 'undefined', // Only run on client
    staleTime: 60000,
  });
}

/**
 * Hook to get user's competition stats
 */
export function useMyriadUserCompetitionStats() {
  const { address, isConnected } = useAccount();

  return useQuery<UserCompetitionStats>({
    queryKey: ['myriad-competition', 'user-stats', address],
    queryFn: async () => {
      if (!address) {
        throw new Error('Wallet not connected');
      }

      const participant = isParticipant(address);

      if (!participant) {
        return {
          is_registered: false,
          pnl_total: 0,
          pnl_percentage: 0,
          starting_balance: 1000,
          current_balance: 1000,
          total_trades: 0,
          winning_trades: 0,
          losing_trades: 0,
          win_rate: 0,
          open_positions: 0,
          total_volume: 0,
          total_participants: getParticipants().length,
        };
      }

      // Get real user stats from Myriad API
      const userStats = await myriadClient.getUserStats(address);

      // Use REAL Myriad data instead of mockup
      // Current Balance = Total value of all positions
      // Starting Balance = Total invested amount
      const currentBalance = userStats.currentValue;
      const startingBalance = userStats.totalInvested;
      const pnlPercentage = userStats.unrealizedPnlPercent;

      // TODO: Calculate winning/losing trades and win rate
      // This would require analyzing events to see which positions were closed at profit/loss

      return {
        is_registered: true,
        pnl_total: userStats.unrealizedPnl,
        pnl_percentage: pnlPercentage,
        starting_balance: startingBalance, // Real invested amount from Myriad
        current_balance: currentBalance, // Real current value from Myriad
        total_trades: userStats.totalTrades,
        winning_trades: 0, // TODO: Calculate from resolved positions
        losing_trades: 0, // TODO: Calculate from resolved positions
        win_rate: 0, // TODO: Calculate from winning/losing trades
        open_positions: userStats.openPositions,
        total_volume: userStats.totalVolume,
        total_participants: getParticipants().length,
      };
    },
    enabled: isConnected && !!address,
    staleTime: 30000,
    refetchInterval: 30000,
  });
}

/**
 * Hook to get leaderboard
 */
export function useMyriadLeaderboard(filters: CompetitionFilters) {
  return useQuery({
    queryKey: ['myriad-competition', 'leaderboard', filters],
    queryFn: async () => {
      const participants = getParticipants();

      if (participants.length === 0) {
        return {
          competition: MYRIAD_COMPETITION_CONFIG,
          entries: [],
          total_count: 0,
          filters,
        };
      }

      // Build leaderboard from participants with real API data
      const entriesPromises = participants.map(async (p) => {
        try {
          const userStats = await myriadClient.getUserStats(p.address);

          const pnlPercentage = p.starting_balance > 0
            ? (userStats.unrealizedPnl / p.starting_balance) * 100
            : 0;

          return {
            rank: 0, // Will be updated after sorting
            address: p.address,
            display_name: undefined,
            pnl_total: userStats.unrealizedPnl,
            pnl_percentage: pnlPercentage,
            total_trades: userStats.totalTrades,
            total_volume: userStats.totalVolume,
            win_rate: 0, // TODO: Calculate from resolved positions
            winning_trades: 0, // TODO: Calculate from resolved positions
            losing_trades: 0, // TODO: Calculate from resolved positions
            open_positions: userStats.openPositions,
          };
        } catch (error) {
          console.error(`Error fetching stats for ${p.address}:`, error);
          // Return zero stats on error
          return {
            rank: 0,
            address: p.address,
            display_name: undefined,
            pnl_total: 0,
            pnl_percentage: 0,
            total_trades: 0,
            total_volume: 0,
            win_rate: 0,
            winning_trades: 0,
            losing_trades: 0,
            open_positions: 0,
          };
        }
      });

      const entries = await Promise.all(entriesPromises);

      // Sort by selected criteria
      entries.sort((a, b) => {
        if (filters.leaderboard_type === 'pnl_total') {
          return b.pnl_total - a.pnl_total;
        } else if (filters.leaderboard_type === 'pnl_percentage') {
          return b.pnl_percentage - a.pnl_percentage;
        } else if (filters.leaderboard_type === 'total_volume') {
          return b.total_volume - a.total_volume;
        }
        return 0;
      });

      // Update ranks
      entries.forEach((entry, index) => {
        entry.rank = index + 1;
      });

      // Apply pagination
      const offset = filters.offset || 0;
      const limit = filters.limit || 50;
      const paginatedEntries = entries.slice(offset, offset + limit);

      return {
        competition: {
          ...MYRIAD_COMPETITION_CONFIG,
          total_participants: participants.length,
        },
        entries: paginatedEntries,
        total_count: entries.length,
        filters,
      };
    },
    enabled: typeof window !== 'undefined', // Only run on client
    staleTime: 30000,
    refetchInterval: 60000,
  });
}

/**
 * Hook to join competition
 */
export function useJoinMyriadCompetition() {
  const queryClient = useQueryClient();
  const { address } = useAccount();

  return useMutation({
    mutationFn: async ({
      startingBalance = 1000,
      signature,
      message,
    }: {
      startingBalance?: number;
      signature?: string;
      message?: string;
    }) => {
      if (!address) {
        throw new Error('Wallet not connected');
      }

      if (isParticipant(address)) {
        throw new Error('Already registered for this competition');
      }

      // Check if competition has started and not ended
      const now = new Date();
      const startDate = new Date(MYRIAD_COMPETITION_CONFIG.start_date);
      const endDate = new Date(MYRIAD_COMPETITION_CONFIG.end_date);

      if (now < startDate) {
        throw new Error(`Competition starts on ${startDate.toLocaleDateString()}`);
      }

      if (now > endDate) {
        throw new Error('Competition has ended');
      }

      const participants = getParticipants();
      const newParticipant: Participant = {
        address: address.toLowerCase(),
        registered_at: new Date().toISOString(),
        starting_balance: startingBalance,
        signature,
        message,
      };
      participants.push(newParticipant);
      saveParticipants(participants);

      return {
        success: true,
        message: 'Successfully joined the BNB Prediction Championship!',
        registered_at: newParticipant.registered_at,
        competition_id: MYRIAD_COMPETITION_CONFIG.id,
        signature_verified: !!signature,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myriad-competition'] });
    },
  });
}

/**
 * Hook to get countdown timer
 */
export function useMyriadCompetitionCountdown(endDate?: string) {
  const { data: competition } = useMyriadCompetition();
  const targetDate = endDate || competition?.end_date;

  return useQuery({
    queryKey: ['myriad-competition', 'countdown', targetDate],
    queryFn: () => {
      if (!targetDate) {
        return {
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isEnded: false,
        };
      }

      const now = new Date().getTime();
      const end = new Date(targetDate).getTime();
      const distance = end - now;

      if (distance < 0) {
        return {
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isEnded: true,
        };
      }

      return {
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
        isEnded: false,
      };
    },
    enabled: !!targetDate,
    refetchInterval: 1000,
  });
}

/**
 * Hook to get user's portfolio positions
 */
export function useMyriadUserPortfolio() {
  const { address, isConnected } = useAccount();

  return useQuery({
    queryKey: ['myriad-competition', 'user-portfolio', address],
    queryFn: async () => {
      if (!address) {
        throw new Error('Wallet not connected');
      }

      const response = await myriadClient.getUserPortfolio(address, { state: 'open' });
      return response.data;
    },
    enabled: isConnected && !!address,
    staleTime: 30000,
    refetchInterval: 30000,
  });
}

/**
 * Hook to get user's trading events/history
 */
export function useMyriadUserEvents(limit: number = 50) {
  const { address, isConnected } = useAccount();

  return useQuery({
    queryKey: ['myriad-competition', 'user-events', address, limit],
    queryFn: async () => {
      if (!address) {
        throw new Error('Wallet not connected');
      }

      const response = await myriadClient.getUserEvents(address, { limit });
      return response.data;
    },
    enabled: isConnected && !!address,
    staleTime: 30000,
    refetchInterval: 30000,
  });
}

/**
 * Hook for UserPositionsTable compatibility
 * Transforms Myriad portfolio data to match the expected structure
 */
export function useMyriadUserPositions(statusFilter?: 'open' | 'closed' | 'all') {
  const { address, isConnected } = useAccount();

  return useQuery({
    queryKey: ['myriad-competition', 'user-positions', address, statusFilter],
    queryFn: async () => {
      if (!address) {
        throw new Error('Wallet not connected');
      }

      // Fetch both open and resolved positions
      const [openResponse, resolvedResponse] = await Promise.all([
        myriadClient.getUserPortfolio(address, { state: 'open' }),
        myriadClient.getUserPortfolio(address, { state: 'resolved' }),
      ]);

      const openPositions = openResponse.data;
      const resolvedPositions = resolvedResponse.data;

      // Transform to expected format (using actual API field names)
      const transformedOpen = openPositions.map((pos, index) => {
        const invested = pos.value - pos.profit; // Calculate invested amount
        const averagePrice = pos.roi !== -1 ? pos.price / (1 + pos.roi) : 0;

        return {
          position_id: `${pos.marketId}-${pos.outcomeId}`,
          market_title: pos.marketTitle || 'Unknown Market',
          outcome: pos.outcomeTitle || 'Unknown Outcome',
          direction: 'long', // Myriad doesn't have short positions
          size: invested,
          entry_price: averagePrice,
          current_price: pos.price || 0,
          exit_price: null,
          unrealized_pnl: pos.profit || 0,
          unrealized_pnl_percentage: (pos.roi || 0) * 100, // Convert to percentage
          realized_pnl: 0,
          realized_pnl_percentage: 0,
          status: 'open' as const,
          created_at: Date.now(),
        };
      });

      const transformedResolved = resolvedPositions.map((pos, index) => {
        const invested = pos.value - pos.profit;
        const averagePrice = pos.roi !== -1 ? pos.price / (1 + pos.roi) : 0;

        return {
          position_id: `${pos.marketId}-${pos.outcomeId}`,
          market_title: pos.marketTitle || 'Unknown Market',
          outcome: pos.outcomeTitle || 'Unknown Outcome',
          direction: 'long',
          size: invested,
          entry_price: averagePrice,
          current_price: pos.price || 0,
          exit_price: pos.price || 0, // Final price when resolved
          unrealized_pnl: 0,
          unrealized_pnl_percentage: 0,
          realized_pnl: pos.profit || 0, // This becomes realized when closed
          realized_pnl_percentage: (pos.roi || 0) * 100,
          status: 'closed' as const,
          created_at: Date.now(),
        };
      });

      const allPositions = [...transformedOpen, ...transformedResolved];

      // Apply filter
      const filteredPositions = statusFilter && statusFilter !== 'all'
        ? allPositions.filter(p => p.status === statusFilter)
        : allPositions;

      return {
        positions: filteredPositions,
        total: allPositions.length,
        open: transformedOpen.length,
        closed: transformedResolved.length,
      };
    },
    enabled: isConnected && !!address,
    staleTime: 30000,
    refetchInterval: 30000,
  });
}
