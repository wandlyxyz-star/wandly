'use client';

import { useState, useEffect } from 'react';
import { Box, Flex, Tabs, Text, Badge } from '@chakra-ui/react';
import { Trophy, Users, User, Store } from 'lucide-react';
import { useAccount } from 'wagmi';
import {
  CompetitionHeader,
  CompetitionStats,
  LeaderboardTabs,
  UserPositionsTable,
  ShareToTwitter,
  JoinCompetitionButton,
  MarketsList,
} from '../components';
import { useUserCompetitionStats, useCompetition } from '../hooks';

export function CompetitionPage() {
  const { isConnected } = useAccount();
  const { data: userStats } = useUserCompetitionStats();
  const { data: competition } = useCompetition();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    setMounted(true);
  }, []);

  const isRegistered = userStats?.is_registered;

  return (
    <Box className="flex flex-col gap-6">
      {/* Competition Header */}
      <CompetitionHeader />

      {/* Tab Navigation */}
      <Tabs.Root
        value={activeTab}
        onValueChange={(e) => setActiveTab(e.value)}
        variant="enclosed"
        colorPalette="teal"
      >
        <Tabs.List
          bg="gray.950/30"
          border="1px solid"
          borderColor="gray.950/60"
          borderRadius="12px"
          p={2}
        >
          <Tabs.Trigger value="overview" flex={1}>
            <Flex align="center" gap={2}>
              <Trophy className="w-4 h-4" />
              <Text>Overview</Text>
            </Flex>
          </Tabs.Trigger>
          <Tabs.Trigger value="leaderboard" flex={1}>
            <Flex align="center" gap={2}>
              <Users className="w-4 h-4" />
              <Text>Leaderboard</Text>
            </Flex>
          </Tabs.Trigger>
          <Tabs.Trigger value="markets" flex={1}>
            <Flex align="center" gap={2}>
              <Store className="w-4 h-4" />
              <Text>Markets</Text>
            </Flex>
          </Tabs.Trigger>
          {mounted && isConnected && isRegistered && (
            <Tabs.Trigger value="profile" flex={1}>
              <Flex align="center" gap={2}>
                <User className="w-4 h-4" />
                <Text>My Profile</Text>
              </Flex>
            </Tabs.Trigger>
          )}
        </Tabs.List>

        {/* Overview Tab */}
        <Tabs.Content value="overview">
          <Box mt={6}>
            {/* Hero Section for Registration */}
            {mounted && (!isConnected || !isRegistered) && (
              <Box
                bg="gradient-to-r from-yellow.400/10 via-teal.400/10 to-blue.400/10"
                border="2px solid"
                borderColor="yellow.400/40"
                borderRadius="16px"
                p={8}
                mb={6}
                textAlign="center"
              >
                <Trophy className="w-20 h-20 mx-auto mb-4 text-yellow-400" />
                <Text fontSize="32px" className="coconat-demi" color="white" mb={2}>
                  {!isConnected ? 'Join the Championship' : 'Ready to Compete?'}
                </Text>
                <Text fontSize="16px" color="teal.400" fontWeight="medium" mb={3}>
                  Powered by Myriad Protocol on BNB Chain
                </Text>
                <Text color="gray.400" fontSize="16px" mb={6} maxW="600px" mx="auto">
                  {!isConnected
                    ? 'Connect your wallet to enter the BNB Prediction Championship and compete for prizes!'
                    : 'Join the championship now and start trading to climb the leaderboard!'}
                </Text>
                {isConnected && !isRegistered && (
                  <JoinCompetitionButton />
                )}
              </Box>
            )}

            {/* Competition Info & Stats */}
            <Box
              bg="gray.950/30"
              border="1px solid"
              borderColor="gray.950/60"
              borderRadius="16px"
              p={6}
              mb={6}
            >
              <Text fontSize="20px" className="coconat-demi" color="white" mb={4}>
                Championship Details
              </Text>
              <Flex direction={{ base: 'column', md: 'row' }} gap={6}>
                <Box flex={1}>
                  <Text color="gray.400" fontSize="14px" mb={2}>About</Text>
                  <Text color="white" fontSize="16px" mb={3}>
                    {competition?.description || 'Compete in prediction markets on BNB Chain and win prizes'}
                  </Text>
                  <Text color="teal.400" fontSize="14px">
                    ⚡ Powered by Myriad Protocol
                  </Text>
                  <Text color="gray.500" fontSize="14px" mb={3}>
                    Trading on BNB Chain
                  </Text>

                  {/* Start & End Dates */}
                  {competition && (
                    <Box mt={4} p={3} bg="gray.950/50" borderRadius="8px">
                      <Flex direction="column" gap={2}>
                        <Flex justify="space-between">
                          <Text color="gray.400" fontSize="13px">Start Date:</Text>
                          <Text color="white" fontSize="13px" className="coconat-demi">
                            {new Date(competition.start_date).toLocaleDateString('en-US', {
                              month: 'short', day: 'numeric', year: 'numeric'
                            })}
                          </Text>
                        </Flex>
                        <Flex justify="space-between">
                          <Text color="gray.400" fontSize="13px">End Date:</Text>
                          <Text color="yellow.400" fontSize="13px" className="coconat-demi">
                            {new Date(competition.end_date).toLocaleDateString('en-US', {
                              month: 'short', day: 'numeric', year: 'numeric'
                            })}
                          </Text>
                        </Flex>
                      </Flex>
                    </Box>
                  )}
                </Box>
                <Box flex={1}>
                  <Text color="gray.400" fontSize="14px" mb={2}>Prize Distribution</Text>
                  <Box>
                    <Flex justify="space-between" mb={2}>
                      <Text color="white">1st Place</Text>
                      <Text color="teal.400" className="coconat-demi">50%</Text>
                    </Flex>
                    <Flex justify="space-between" mb={2}>
                      <Text color="white">2nd Place</Text>
                      <Text color="teal.400" className="coconat-demi">30%</Text>
                    </Flex>
                    <Flex justify="space-between">
                      <Text color="white">3rd Place</Text>
                      <Text color="teal.400" className="coconat-demi">20%</Text>
                    </Flex>
                  </Box>
                </Box>
              </Flex>
            </Box>

            {/* Quick Stats for Registered Users */}
            {mounted && isConnected && isRegistered && (
              <Box>
                <Flex justify="space-between" align="center" mb={4}>
                  <Text fontSize="20px" className="coconat-demi" color="white">
                    Your Performance
                  </Text>
                  <ShareToTwitter />
                </Flex>
                <CompetitionStats />
              </Box>
            )}
          </Box>
        </Tabs.Content>

        {/* Leaderboard Tab */}
        <Tabs.Content value="leaderboard">
          <Box mt={6}>
            <LeaderboardTabs />
          </Box>
        </Tabs.Content>

        {/* Markets Tab */}
        <Tabs.Content value="markets">
          <Box mt={6}>
            <MarketsList />
          </Box>
        </Tabs.Content>

        {/* Profile Tab (Only for registered users) */}
        {mounted && isConnected && isRegistered && (
          <Tabs.Content value="profile">
            <Box mt={6}>
              {/* User Stats Header */}
              <Box
                bg="gradient-to-r from-teal.400/10 to-blue.400/10"
                border="2px solid"
                borderColor="teal.400/30"
                borderRadius="16px"
                p={6}
                mb={6}
              >
                <Flex justify="space-between" align="center" mb={4}>
                  <Flex align="center" gap={3}>
                    <User className="w-8 h-8 text-teal-400" />
                    <Text fontSize="24px" className="coconat-demi" color="white">
                      My Profile
                    </Text>
                  </Flex>
                  <ShareToTwitter />
                </Flex>
                <CompetitionStats />
              </Box>

              {/* User Positions */}
              <Box
                bg="gray.950/30"
                border="1px solid"
                borderColor="gray.950/60"
                borderRadius="16px"
                p={6}
              >
                <Text fontSize="20px" className="coconat-demi" color="white" mb={4}>
                  My Positions
                </Text>
                <UserPositionsTable />
              </Box>
            </Box>
          </Tabs.Content>
        )}
      </Tabs.Root>
    </Box>
  );
}
