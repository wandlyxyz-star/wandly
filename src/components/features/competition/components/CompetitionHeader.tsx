'use client';

import { useState, useEffect } from 'react';
import { Box, Text, Flex, Badge, Spinner } from '@chakra-ui/react';
import { Trophy, Users, Clock } from 'lucide-react';
import { useCompetition, useCompetitionCountdown } from '../hooks';

export function CompetitionHeader() {
  const { data: competition, isLoading } = useCompetition();
  const { data: countdown } = useCompetitionCountdown(competition?.end_date);
  const [mounted, setMounted] = useState(false);

  // Only show countdown after client-side hydration
  useEffect(() => {
    setMounted(true);
  }, []);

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

  if (!competition) {
    return (
      <Box
        bg="gray.950/30"
        border="1px solid"
        borderColor="gray.950/60"
        borderRadius="16px"
        p={8}
      >
        <Text color="gray.400">No active competition found</Text>
      </Box>
    );
  }

  const statusColors = {
    upcoming: 'blue',
    active: 'green',
    ended: 'gray',
  };

  return (
    <Box
      bg="gray.950/30"
      border="1px solid"
      borderColor="gray.950/60"
      borderRadius="16px"
      p={8}
    >
      {/* Header Section */}
      <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" align={{ base: 'start', md: 'center' }} gap={4} mb={6}>
        <Box>
          <Flex align="center" gap={3} mb={2}>
            <Trophy className="w-8 h-8 text-yellow-400" />
            <Box>
              <Text fontSize="32px" className="coconat-demi" color="white" lineHeight="1.2">
                {competition.title}
              </Text>
              <Text fontSize="14px" color="teal.400" fontWeight="medium">
                Powered by Myriad Protocol
              </Text>
            </Box>
          </Flex>
          <Text color="gray.400" fontSize="16px" mb={3}>
            {competition.description}
          </Text>
          <Flex gap={2} align="center">
            <Badge colorPalette={statusColors[competition.status]} size="lg" className="capitalize">
              {competition.status}
            </Badge>
            {mounted && competition.status === 'active' && countdown && !countdown.isEnded && (
              <Badge colorPalette="teal" size="lg">
                <Clock className="w-3 h-3 inline mr-1" />
                {countdown.days}d {countdown.hours}h {countdown.minutes}m {countdown.seconds}s
              </Badge>
            )}
          </Flex>
        </Box>

        {/* Prize Pool */}
        <Box
          bg="teal.400/10"
          border="2px solid"
          borderColor="teal.400/30"
          borderRadius="12px"
          p={6}
          textAlign="center"
          minW="200px"
        >
          <Text color="gray.400" fontSize="14px" mb={1}>
            Prize Pool
          </Text>
          <Text fontSize="36px" className="coconat-demi" color="teal.400">
            {competition.prize_pool.toLocaleString()}
          </Text>
          <Text color="gray.400" fontSize="14px" className="uppercase">
            {competition.prize_currency}
          </Text>
        </Box>
      </Flex>

      {/* Stats Row */}
      <Flex
        direction={{ base: 'column', sm: 'row' }}
        gap={4}
        p={4}
        bg="gray.950/50"
        borderRadius="12px"
      >
        <Flex align="center" gap={2} flex={1}>
          <Users className="w-5 h-5 text-gray-400" />
          <Box>
            <Text color="gray.400" fontSize="12px">
              Participants
            </Text>
            <Text color="white" fontSize="20px" className="coconat-demi">
              {competition.total_participants.toLocaleString()}
            </Text>
          </Box>
        </Flex>

        <Box h="40px" w="1px" bg="gray.700" display={{ base: 'none', sm: 'block' }} />

        <Flex align="center" gap={2} flex={1}>
          <Trophy className="w-5 h-5 text-gray-400" />
          <Box>
            <Text color="gray.400" fontSize="12px">
              Total Trades
            </Text>
            <Text color="white" fontSize="20px" className="coconat-demi">
              {competition.total_trades.toLocaleString()}
            </Text>
          </Box>
        </Flex>

        <Box h="40px" w="1px" bg="gray.700" display={{ base: 'none', sm: 'block' }} />

        <Flex align="center" gap={2} flex={1}>
          <Box>
            <Text color="gray.400" fontSize="12px">
              Total Volume
            </Text>
            <Text color="white" fontSize="20px" className="coconat-demi">
              ${(competition.total_volume / 1000).toFixed(1)}k
            </Text>
          </Box>
        </Flex>
      </Flex>

      {/* Countdown Timer (Large Display when active) */}
      {mounted && competition.status === 'active' && countdown && !countdown.isEnded && (
        <Box mt={6} p={4} bg="teal.400/5" borderRadius="12px" border="1px solid" borderColor="teal.400/20">
          <Text color="gray.400" fontSize="12px" textAlign="center" mb={2}>
            Competition Ends In
          </Text>
          <Flex justify="center" gap={4}>
            <Box textAlign="center">
              <Text fontSize="32px" className="coconat-demi" color="teal.400">
                {countdown.days}
              </Text>
              <Text color="gray.400" fontSize="12px">
                Days
              </Text>
            </Box>
            <Text fontSize="32px" color="gray.600" className="coconat-demi">:</Text>
            <Box textAlign="center">
              <Text fontSize="32px" className="coconat-demi" color="teal.400">
                {countdown.hours.toString().padStart(2, '0')}
              </Text>
              <Text color="gray.400" fontSize="12px">
                Hours
              </Text>
            </Box>
            <Text fontSize="32px" color="gray.600" className="coconat-demi">:</Text>
            <Box textAlign="center">
              <Text fontSize="32px" className="coconat-demi" color="teal.400">
                {countdown.minutes.toString().padStart(2, '0')}
              </Text>
              <Text color="gray.400" fontSize="12px">
                Minutes
              </Text>
            </Box>
            <Text fontSize="32px" color="gray.600" className="coconat-demi">:</Text>
            <Box textAlign="center">
              <Text fontSize="32px" className="coconat-demi" color="teal.400">
                {countdown.seconds.toString().padStart(2, '0')}
              </Text>
              <Text color="gray.400" fontSize="12px">
                Seconds
              </Text>
            </Box>
          </Flex>
        </Box>
      )}
    </Box>
  );
}
