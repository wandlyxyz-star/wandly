'use client';

import { useState, useEffect } from 'react';
import { Box, Text, Flex, Grid, Spinner, Badge } from '@chakra-ui/react';
import { TrendingUp, TrendingDown, Trophy, Target, DollarSign, BarChart3 } from 'lucide-react';
import { useAccount } from 'wagmi';
import { useUserCompetitionStats } from '../hooks';
import { JoinCompetitionButton } from './JoinCompetitionButton';

export function CompetitionStats() {
  const { isConnected } = useAccount();
  const { data: stats, isLoading } = useUserCompetitionStats();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isConnected) {
    return (
      <Box
        bg="gray.950/30"
        border="1px solid"
        borderColor="gray.950/60"
        borderRadius="16px"
        p={8}
        textAlign="center"
      >
        <Text color="gray.400" mb={4}>
          Connect your wallet to view your competition stats
        </Text>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box
        bg="gray.950/30"
        border="1px solid"
        borderColor="gray.950/60"
        borderRadius="16px"
        p={8}
        className="flex items-center justify-center"
      >
        <Spinner size="lg" color="teal.400" />
      </Box>
    );
  }

  // User not registered
  if (!stats?.is_registered) {
    return (
      <Box
        bg="gray.950/30"
        border="1px solid"
        borderColor="gray.950/60"
        borderRadius="16px"
        p={8}
      >
        <Flex direction="column" align="center" gap={4}>
          <Trophy className="w-16 h-16 text-teal-400" />
          <Text fontSize="24px" className="coconat-demi" color="white">
            Join the Competition
          </Text>
          <Text color="gray.400" textAlign="center" maxW="500px">
            Compete against other traders for a share of the 2000 USDC prize pool. Track your performance and climb the leaderboard!
          </Text>
          <JoinCompetitionButton />
        </Flex>
      </Box>
    );
  }

  const pnlPositive = stats.pnl_total >= 0;
  const pnlPercentagePositive = stats.pnl_percentage >= 0;

  return (
    <Box>
      <Flex justify="space-between" align="center" mb={4}>
        <Text fontSize="20px" className="coconat-demi" color="white">
          Your Performance
        </Text>
        {mounted && stats.registered_at && (
          <Text color="gray.400" fontSize="14px">
            Joined {new Date(stats.registered_at).toLocaleDateString()}
          </Text>
        )}
      </Flex>

      <Grid
        gridTemplateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}
        gap={4}
      >
        {/* PNL Total */}
        <Box
          bg="gray.950/30"
          border="1px solid"
          borderColor="gray.950/60"
          borderRadius="12px"
          p={6}
        >
          <Flex justify="space-between" align="start" mb={4}>
            <Box>
              <Text color="gray.400" fontSize="12px" mb={1}>
                Total PNL
              </Text>
              <Flex align="baseline" gap={2}>
                <Text
                  fontSize="28px"
                  className="coconat-demi"
                  color={mounted ? (pnlPositive ? 'green.400' : 'red.400') : 'gray.400'}
                >
                  {mounted && pnlPositive ? '+' : ''}{stats.pnl_total.toFixed(2)}
                </Text>
                <Text color="gray.400" fontSize="14px">
                  USDC
                </Text>
              </Flex>
            </Box>
            <Box p={2} bg={mounted ? (pnlPositive ? 'green.400/10' : 'red.400/10') : 'gray.400/10'} borderRadius="8px">
              {mounted && pnlPositive ? (
                <TrendingUp className="w-5 h-5 text-green-400" />
              ) : mounted ? (
                <TrendingDown className="w-5 h-5 text-red-400" />
              ) : (
                <TrendingUp className="w-5 h-5 text-gray-400" />
              )}
            </Box>
          </Flex>
          {stats.rank_by_pnl && (
            <Badge colorPalette="teal" size="sm">
              Rank #{stats.rank_by_pnl} / {stats.total_participants}
            </Badge>
          )}
        </Box>

        {/* PNL Percentage */}
        <Box
          bg="gray.950/30"
          border="1px solid"
          borderColor="gray.950/60"
          borderRadius="12px"
          p={6}
        >
          <Flex justify="space-between" align="start" mb={4}>
            <Box>
              <Text color="gray.400" fontSize="12px" mb={1}>
                Profit %
              </Text>
              <Flex align="baseline" gap={2}>
                <Text
                  fontSize="28px"
                  className="coconat-demi"
                  color={mounted ? (pnlPercentagePositive ? 'green.400' : 'red.400') : 'gray.400'}
                >
                  {mounted && pnlPercentagePositive ? '+' : ''}{stats.pnl_percentage.toFixed(2)}%
                </Text>
              </Flex>
            </Box>
            <Box p={2} bg={mounted ? (pnlPercentagePositive ? 'green.400/10' : 'red.400/10') : 'gray.400/10'} borderRadius="8px">
              <Target className="w-5 h-5 text-teal-400" />
            </Box>
          </Flex>
          {stats.rank_by_percentage && (
            <Badge colorPalette="purple" size="sm">
              Rank #{stats.rank_by_percentage} / {stats.total_participants}
            </Badge>
          )}
        </Box>

        {/* Win Rate */}
        <Box
          bg="gray.950/30"
          border="1px solid"
          borderColor="gray.950/60"
          borderRadius="12px"
          p={6}
        >
          <Flex justify="space-between" align="start" mb={4}>
            <Box>
              <Text color="gray.400" fontSize="12px" mb={1}>
                Win Rate
              </Text>
              <Flex align="baseline" gap={2}>
                <Text fontSize="28px" className="coconat-demi" color="white">
                  {stats.win_rate.toFixed(1)}%
                </Text>
              </Flex>
            </Box>
            <Box p={2} bg="blue.400/10" borderRadius="8px">
              <Trophy className="w-5 h-5 text-blue-400" />
            </Box>
          </Flex>
          <Text color="gray.400" fontSize="12px">
            {stats.winning_trades}W / {stats.losing_trades}L
          </Text>
        </Box>

        {/* Total Trades */}
        <Box
          bg="gray.950/30"
          border="1px solid"
          borderColor="gray.950/60"
          borderRadius="12px"
          p={6}
        >
          <Flex justify="space-between" align="start" mb={2}>
            <Box>
              <Text color="gray.400" fontSize="12px" mb={1}>
                Total Trades
              </Text>
              <Text fontSize="28px" className="coconat-demi" color="white">
                {stats.total_trades}
              </Text>
            </Box>
            <Box p={2} bg="purple.400/10" borderRadius="8px">
              <BarChart3 className="w-5 h-5 text-purple-400" />
            </Box>
          </Flex>
          <Text color="gray.400" fontSize="12px">
            {stats.open_positions} open positions
          </Text>
        </Box>

        {/* Portfolio Value */}
        <Box
          bg="gray.950/30"
          border="1px solid"
          borderColor="gray.950/60"
          borderRadius="12px"
          p={6}
        >
          <Flex justify="space-between" align="start" mb={2}>
            <Box>
              <Text color="gray.400" fontSize="12px" mb={1}>
                Portfolio Value
              </Text>
              <Text fontSize="28px" className="coconat-demi" color="white">
                ${stats.current_balance.toFixed(2)}
              </Text>
            </Box>
            <Box p={2} bg="teal.400/10" borderRadius="8px">
              <DollarSign className="w-5 h-5 text-teal-400" />
            </Box>
          </Flex>
          <Text color="gray.400" fontSize="12px">
            Invested: ${stats.starting_balance.toFixed(2)}
          </Text>
        </Box>

        {/* Total Volume */}
        <Box
          bg="gray.950/30"
          border="1px solid"
          borderColor="gray.950/60"
          borderRadius="12px"
          p={6}
        >
          <Flex justify="space-between" align="start" mb={2}>
            <Box>
              <Text color="gray.400" fontSize="12px" mb={1}>
                Total Volume
              </Text>
              <Text fontSize="28px" className="coconat-demi" color="white">
                ${(stats.total_volume / 1000).toFixed(1)}k
              </Text>
            </Box>
            <Box p={2} bg="orange.400/10" borderRadius="8px">
              <BarChart3 className="w-5 h-5 text-orange-400" />
            </Box>
          </Flex>
          {mounted && stats.last_trade_at && (
            <Text color="gray.400" fontSize="12px">
              Last trade: {new Date(stats.last_trade_at).toLocaleDateString()}
            </Text>
          )}
        </Box>
      </Grid>
    </Box>
  );
}
