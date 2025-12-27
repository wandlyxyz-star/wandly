'use client';

import { useState } from 'react';
import { Box, Table, Text, Flex, Badge, Spinner, Tabs } from '@chakra-ui/react';
import { TrendingUp, TrendingDown, ChevronRight } from 'lucide-react';
import { useAccount } from 'wagmi';
import { useUserPositions } from '../hooks';

export function UserPositionsTable() {
  const { isConnected } = useAccount();
  const [statusFilter, setStatusFilter] = useState<'open' | 'closed' | 'all'>('all');

  const { data, isLoading } = useUserPositions(statusFilter);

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
        <Text color="gray.400">
          Connect your wallet to view your positions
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

  const positions = data?.positions || [];
  const openPositions = positions.filter(p => p.status === 'open');
  const closedPositions = positions.filter(p => p.status === 'closed');

  return (
    <Box>
      <Flex justify="space-between" align="center" mb={4}>
        <Text fontSize="20px" className="coconat-demi" color="white">
          Your Positions
        </Text>
        <Text color="gray.400" fontSize="14px">
          {positions.length} total positions
        </Text>
      </Flex>

      {/* Status Filter Tabs */}
      <Tabs.Root
        value={statusFilter}
        onValueChange={(e) => setStatusFilter(e.value as 'open' | 'closed' | 'all')}
        variant="enclosed"
        size="md"
      >
        <Tabs.List
          bg="gray.950/30"
          borderRadius="12px"
          p={1}
          mb={4}
          border="1px solid"
          borderColor="gray.950/60"
        >
          <Tabs.Trigger value="all">
            All ({positions.length})
          </Tabs.Trigger>
          <Tabs.Trigger value="open">
            Open ({openPositions.length})
          </Tabs.Trigger>
          <Tabs.Trigger value="closed">
            Closed ({closedPositions.length})
          </Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>

      {/* Positions Table */}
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
              <Table.ColumnHeader>Market</Table.ColumnHeader>
              <Table.ColumnHeader>Outcome</Table.ColumnHeader>
              <Table.ColumnHeader>Direction</Table.ColumnHeader>
              <Table.ColumnHeader>Size</Table.ColumnHeader>
              <Table.ColumnHeader>Entry</Table.ColumnHeader>
              <Table.ColumnHeader>Current</Table.ColumnHeader>
              <Table.ColumnHeader>P&L</Table.ColumnHeader>
              <Table.ColumnHeader>Status</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {positions.map((position) => {
              const isOpen = position.status === 'open';
              const pnl = isOpen ? position.unrealized_pnl : (position.realized_pnl || 0);
              const pnlPercentage = isOpen ? position.unrealized_pnl_percentage : (position.realized_pnl_percentage || 0);
              const isProfitable = pnl >= 0;

              return (
                <Table.Row
                  key={position.position_id}
                  _hover={{ bg: 'gray.950/50', cursor: 'pointer' }}
                >
                  <Table.Cell>
                    <Text color="white" className="commissioner-regular" maxW="200px" truncate>
                      {position.market_title}
                    </Text>
                  </Table.Cell>

                  <Table.Cell>
                    <Badge colorPalette="purple" size="sm">
                      {position.outcome}
                    </Badge>
                  </Table.Cell>

                  <Table.Cell>
                    <Badge
                      colorPalette={position.direction === 'long' ? 'green' : 'red'}
                      size="sm"
                      className="uppercase"
                    >
                      {position.direction}
                    </Badge>
                  </Table.Cell>

                  <Table.Cell>
                    <Text color="gray.300">
                      ${position.size.toFixed(2)}
                    </Text>
                  </Table.Cell>

                  <Table.Cell>
                    <Text color="gray.300">
                      {(position.entry_price * 100).toFixed(1)}%
                    </Text>
                  </Table.Cell>

                  <Table.Cell>
                    <Text color="gray.300">
                      {((isOpen ? position.current_price : position.exit_price || 0) * 100).toFixed(1)}%
                    </Text>
                  </Table.Cell>

                  <Table.Cell>
                    <Flex align="center" gap={1}>
                      {isProfitable ? (
                        <TrendingUp className="w-4 h-4 text-green-400" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-400" />
                      )}
                      <Box>
                        <Text
                          color={isProfitable ? 'green.400' : 'red.400'}
                          className="coconat-demi"
                          fontSize="14px"
                        >
                          {isProfitable ? '+' : ''}${pnl.toFixed(2)}
                        </Text>
                        <Text
                          color={isProfitable ? 'green.400' : 'red.400'}
                          fontSize="12px"
                        >
                          ({isProfitable ? '+' : ''}{pnlPercentage.toFixed(1)}%)
                        </Text>
                      </Box>
                    </Flex>
                  </Table.Cell>

                  <Table.Cell>
                    <Flex align="center" gap={2}>
                      <Badge
                        colorPalette={isOpen ? 'teal' : 'gray'}
                        size="sm"
                        className="capitalize"
                      >
                        {position.status}
                      </Badge>
                      <ChevronRight className="w-4 h-4 text-gray-500" />
                    </Flex>
                  </Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table.Root>

        {positions.length === 0 && (
          <Box p={8} textAlign="center">
            <Text color="gray.400">No positions found</Text>
            <Text color="gray.500" fontSize="14px" mt={2}>
              Start trading to see your positions here
            </Text>
          </Box>
        )}
      </Box>
    </Box>
  );
}
