'use client';

import { useState, useEffect } from 'react';
import { Box, Table, Text, Flex, Badge, Spinner, Input, Button } from '@chakra-ui/react';
import { Trophy, TrendingUp, TrendingDown, Search, Medal } from 'lucide-react';
import { useAccount } from 'wagmi';
import { useLeaderboard } from '../hooks';
import type { LeaderboardType } from '../types';

interface LeaderboardTableProps {
  leaderboardType?: LeaderboardType;
}

export function LeaderboardTable({ leaderboardType = 'pnl_total' }: LeaderboardTableProps) {
  const { address } = useAccount();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [mounted, setMounted] = useState(false);
  const pageSize = 50;

  useEffect(() => {
    setMounted(true);
  }, []);

  const { data, isLoading, error } = useLeaderboard({
    leaderboard_type: leaderboardType,
    search: search || undefined,
    limit: pageSize,
    offset: page * pageSize,
  });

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

  if (error) {
    return (
      <Box
        bg="gray.950/30"
        border="1px solid"
        borderColor="gray.950/60"
        borderRadius="16px"
        p={8}
      >
        <Text color="red.400">Failed to load leaderboard</Text>
      </Box>
    );
  }

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <Badge colorPalette="yellow" size="lg" className="flex items-center gap-1">
          <Medal className="w-4 h-4" />
          1st
        </Badge>
      );
    }
    if (rank === 2) {
      return (
        <Badge colorPalette="gray" size="lg" className="flex items-center gap-1">
          <Medal className="w-4 h-4" />
          2nd
        </Badge>
      );
    }
    if (rank === 3) {
      return (
        <Badge colorPalette="orange" size="lg" className="flex items-center gap-1">
          <Medal className="w-4 h-4" />
          3rd
        </Badge>
      );
    }
    return (
      <Text fontSize="18px" className="coconat-demi" color="gray.400">
        #{rank}
      </Text>
    );
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const totalPages = Math.ceil((data?.total_count || 0) / pageSize);

  return (
    <Box>
      {/* Search Bar */}
      <Box mb={4}>
        <Input
          placeholder="Search by address..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0); // Reset to first page on search
          }}
          size="lg"
          bg="gray.950/30"
          borderColor="gray.950/60"
        />
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
      </Box>

      {/* Table */}
      <Box
        bg="gray.950/30"
        border="1px solid"
        borderColor="gray.950/60"
        borderRadius="16px"
        overflow="hidden"
      >
        <Table.Root size="lg" variant="outline">
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Rank</Table.ColumnHeader>
              <Table.ColumnHeader>Trader</Table.ColumnHeader>
              <Table.ColumnHeader>P&L Total (USDC)</Table.ColumnHeader>
              <Table.ColumnHeader>P&L %</Table.ColumnHeader>
              <Table.ColumnHeader>Win Rate</Table.ColumnHeader>
              <Table.ColumnHeader>Trades</Table.ColumnHeader>
              <Table.ColumnHeader>Volume</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {data?.entries.map((entry) => {
              const isCurrentUser = mounted && address?.toLowerCase() === entry.address.toLowerCase();
              const isProfitableTotal = entry.pnl_total >= 0;
              const isProfitablePercent = entry.pnl_percentage >= 0;

              return (
                <Table.Row
                  key={entry.address}
                  bg={isCurrentUser ? 'teal.400/10' : undefined}
                  _hover={{ bg: 'gray.950/50' }}
                >
                  <Table.Cell>
                    {getRankBadge(entry.rank)}
                  </Table.Cell>

                  <Table.Cell>
                    <Flex align="center" gap={2}>
                      <Text
                        color={isCurrentUser ? 'teal.400' : 'white'}
                        className="commissioner-regular"
                        fontWeight={isCurrentUser ? 'bold' : 'normal'}
                      >
                        {entry.display_name || formatAddress(entry.address)}
                      </Text>
                      {isCurrentUser && (
                        <Badge colorPalette="teal" size="sm">
                          You
                        </Badge>
                      )}
                    </Flex>
                  </Table.Cell>

                  {/* P&L Total Column */}
                  <Table.Cell>
                    <Flex align="center" gap={2}>
                      {isProfitableTotal ? (
                        <TrendingUp className="w-4 h-4 text-green-400" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-400" />
                      )}
                      <Text
                        color={isProfitableTotal ? 'green.400' : 'red.400'}
                        className="coconat-demi"
                      >
                        {isProfitableTotal ? '+' : ''}
                        {entry.pnl_total.toFixed(2)}
                      </Text>
                    </Flex>
                  </Table.Cell>

                  {/* P&L Percentage Column */}
                  <Table.Cell>
                    <Text
                      color={isProfitablePercent ? 'green.400' : 'red.400'}
                      className="coconat-demi"
                    >
                      {isProfitablePercent ? '+' : ''}
                      {entry.pnl_percentage.toFixed(2)}%
                    </Text>
                  </Table.Cell>

                  <Table.Cell>
                    <Text color="gray.300">
                      {entry.win_rate.toFixed(1)}%
                    </Text>
                    <Text color="gray.500" fontSize="12px">
                      {entry.winning_trades}W / {entry.losing_trades}L
                    </Text>
                  </Table.Cell>

                  <Table.Cell>
                    <Text color="white">
                      {entry.total_trades}
                    </Text>
                  </Table.Cell>

                  <Table.Cell>
                    <Text color="gray.300">
                      ${(entry.total_volume / 1000).toFixed(1)}k
                    </Text>
                  </Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table.Root>

        {(!data?.entries || data.entries.length === 0) && (
          <Box p={8} textAlign="center">
            <Text color="gray.400">No traders found</Text>
          </Box>
        )}
      </Box>

      {/* Pagination */}
      {totalPages > 1 && (
        <Flex justify="space-between" align="center" mt={4}>
          <Text color="gray.400" fontSize="14px">
            Showing {page * pageSize + 1} - {Math.min((page + 1) * pageSize, data?.total_count || 0)} of {data?.total_count || 0}
          </Text>
          <Flex gap={2}>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
              disabled={page >= totalPages - 1}
            >
              Next
            </Button>
          </Flex>
        </Flex>
      )}
    </Box>
  );
}
