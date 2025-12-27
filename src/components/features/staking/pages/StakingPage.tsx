"use client";

import { useEffect, useState } from "react";
import { Box, VStack, Text, Grid, Alert, HStack, Collapsible, IconButton } from "@chakra-ui/react";
import { Coins, ChevronDown, ChevronRight } from "lucide-react";
import { useAccount } from "wagmi";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { StakingStats } from "../components/StakingStats";
import { UserStakingInfo } from "../components/UserStakingInfo";
import { StakeForm } from "../components/StakeForm";
import { NetworkCheck } from "../components/NetworkCheck";
import { ConnectWalletPrompt } from "../components/ConnectWalletPrompt";
// import { DebugInfo } from "../components/DebugInfo";
import { TransactionHistory } from "../components/TransactionHistory";
import { useStakingStats } from "../hooks/useStaking";
import { useNavigation } from "@/hooks/useNavigation";
import { STAKING_CONFIG, formatTokenAmount } from "@/config/staking.config";
import { TransactionRefetchProvider } from "@/contexts/TransactionRefetchContext";
import { useSidebar } from "@/contexts/SidebarContext";

export function StakingPage() {
  const { isConnected } = useAccount();
  const { stats } = useStakingStats();
  const { setActive } = useNavigation();
  const { sidebarWidth } = useSidebar();
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);

  const breadcrumbItems = [
    { label: "Staking", href: "/staking" },
    { label: "Season 1", icon: Coins },
  ];

  // Set active navigation item
  useEffect(() => {
    setActive("staking");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Block scroll when modal is open (only for page content, not navbar)
  useEffect(() => {
    if (!isConnected) {
      // Don't block body scroll to allow navbar interaction
      // The modal overlay will be fixed and take full viewport
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isConnected]);

  return (
    <TransactionRefetchProvider>
      <Box
        px={{ base: 4, lg: 6 }}
        pt={{ base: 4, lg: 8 }}
        pb={{ base: 0, lg: 8 }}
        position="relative"
        height={!isConnected ? "100vh" : "auto"}
        overflow={!isConnected ? "hidden" : "visible"}
      >
        <VStack align="stretch" gap={{ base: 6, md: 8 }}>
        {/* Header */}
        <Box filter={!isConnected ? "blur(8px)" : "none"}>
          <Breadcrumb items={breadcrumbItems} />
          <HStack gap={3} align="center">
            <Text
              fontSize="28px"
              letterSpacing="-0.02em"
              color="gray.300"
              className="coconat-demi"
            >
              $WAND Staking Season
            </Text>
            <Box
              bg="teal.700"
              color="white"
              w="32px"
              h="32px"
              borderRadius="full"
              display="flex"
              alignItems="center"
              justifyContent="center"
              fontSize="18px"
              fontWeight="bold"
              className="coconat-demi"
            >
              1
            </Box>
          </HStack>
          <Text
            color="gray.600"
            fontSize="16px"
            mt={2}
            className="coconat-regular-text"
          >
            Stake your $WAND tokens and earn rewards
          </Text>
        </Box>

        {/* Connect Wallet Overlay - shown when wallet not connected */}
        {!isConnected && (
          <Box
            position="fixed"
            top={{ base: "160px", lg: "80px" }}
            left={{ base: 0, lg: `${sidebarWidth}px` }}
            right="0"
            bottom="0"
            display="flex"
            alignItems={{ base: "center", lg: "flex-start" }}
            justifyContent="center"
            zIndex={999}
            px={4}
            pt={{ base: 0, lg: "15vh" }}
          >
            <ConnectWalletPrompt />
          </Box>
        )}

        {/* Content - only shown when wallet is connected */}
        {isConnected && (
        <>
        {/* Network Check Warning */}
        <NetworkCheck />

        {/* Debug Info - Hidden in production */}
        {/* <DebugInfo /> */}

        {/* Paused Warning */}
        {stats?.isPaused && (
          <Alert.Root status="warning">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>Staking Paused</Alert.Title>
              <Alert.Description>
                Staking is currently paused. You can still harvest rewards and view your position,
                but deposits and withdrawals are temporarily disabled.
              </Alert.Description>
            </Alert.Content>
          </Alert.Root>
        )}

        {/* Global Stats */}
        <StakingStats />

        {/* Main Content - Two Columns */}
        <Grid templateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap={6}>
          {/* Left Column - User Info */}
          <UserStakingInfo />

          {/* Right Column - Stake Form */}
          <StakeForm />
        </Grid>

        {/* How It Works Section - Collapsible */}
        <Collapsible.Root open={isHowItWorksOpen} onOpenChange={(e) => setIsHowItWorksOpen(e.open)}>
          <Box
            bg="gray.950/30"
            border="1px solid"
            borderColor="gray.950/60"
            borderRadius="20px"
            overflow="hidden"
            position="relative"
            _before={{
              content: '""',
              position: "absolute",
              inset: 0,
              borderRadius: "20px",
              padding: "1px",
              background: "linear-gradient(90deg, rgba(255, 255, 255, 0.024) 0%, rgba(255, 255, 255, 0.08) 100%)",
              backgroundAttachment: "fixed",
              WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
              pointerEvents: "none",
            }}
          >
            <Collapsible.Trigger asChild>
              <HStack
                p={{ base: 4, md: 6 }}
                justify="space-between"
                cursor="pointer"
                _hover={{ bg: "gray.900/30" }}
                transition="all 0.2s"
              >
                <Text fontSize="24px" color="gray.300" className="coconat-demi">
                  How It Works
                </Text>
                <IconButton
                  variant="ghost"
                  size="sm"
                  aria-label="Toggle How It Works"
                  style={{
                    transform: isHowItWorksOpen ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s",
                  }}
                >
                  <ChevronDown />
                </IconButton>
              </HStack>
            </Collapsible.Trigger>

            <Collapsible.Content>
              <VStack align="stretch" gap={6} px={{ base: 4, md: 6 }} pb={{ base: 4, md: 6 }}>
                <HStack align="start" gap={4} pt={4} display={{ base: "none", lg: "flex" }}>
                  <Box flex="1">
                    <HStack mb={2} gap={3} align="center">
                      <Box
                        bg="teal.700"
                        color="white"
                        w="24px"
                        h="24px"
                        borderRadius="full"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="14px"
                        fontWeight="bold"
                        className="coconat-demi"
                        flexShrink={0}
                      >
                        1
                      </Box>
                      <Text fontSize="16px" color="teal.500" fontWeight="bold" className="coconat-demi">
                        Stake $WAND
                      </Text>
                    </HStack>
                    <Text fontSize="14px" color="gray.600" className="coconat-regular-text">
                      Deposit your {STAKING_CONFIG.SEASON_1.TOKEN_SYMBOL} tokens into the staking contract. Your tokens will be locked
                      for {STAKING_CONFIG.SEASON_1.LOCK_DURATION_DAYS} days.
                    </Text>
                  </Box>

                  <Box display="flex" alignItems="center" h="24px">
                    <ChevronRight size={32} strokeWidth={3} color="#1f2937" />
                  </Box>

                  <Box flex="1">
                    <HStack mb={2} gap={3} align="center">
                      <Box
                        bg="teal.700"
                        color="white"
                        w="24px"
                        h="24px"
                        borderRadius="full"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="14px"
                        fontWeight="bold"
                        className="coconat-demi"
                        flexShrink={0}
                      >
                        2
                      </Box>
                      <Text fontSize="16px" color="teal.500" fontWeight="bold" className="coconat-demi">
                        Earn Rewards
                      </Text>
                    </HStack>
                    <Text fontSize="14px" color="gray.600" className="coconat-regular-text">
                      Earn rewards based on the current APY. Rewards accumulate every second automatically.
                    </Text>
                  </Box>

                  <Box display="flex" alignItems="center" h="24px">
                    <ChevronRight size={32} strokeWidth={3} color="#1f2937" />
                  </Box>

                  <Box flex="1">
                    <HStack mb={2} gap={3} align="center">
                      <Box
                        bg="teal.700"
                        color="white"
                        w="24px"
                        h="24px"
                        borderRadius="full"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="14px"
                        fontWeight="bold"
                        className="coconat-demi"
                        flexShrink={0}
                      >
                        3
                      </Box>
                      <Text fontSize="16px" color="teal.500" fontWeight="bold" className="coconat-demi">
                        Compound or Harvest
                      </Text>
                    </HStack>
                    <Text fontSize="14px" color="gray.600" className="coconat-regular-text">
                      Compound your rewards to reinvest them and maximize gains, or harvest to claim them to your wallet.
                    </Text>
                  </Box>

                  <Box display="flex" alignItems="center" h="24px">
                    <ChevronRight size={32} strokeWidth={3} color="#1f2937" />
                  </Box>

                  <Box flex="1">
                    <HStack mb={2} gap={3} align="center">
                      <Box
                        bg="teal.700"
                        color="white"
                        w="24px"
                        h="24px"
                        borderRadius="full"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="14px"
                        fontWeight="bold"
                        className="coconat-demi"
                        flexShrink={0}
                      >
                        4
                      </Box>
                      <Text fontSize="16px" color="teal.500" fontWeight="bold" className="coconat-demi">
                        Unstake
                      </Text>
                    </HStack>
                    <Text fontSize="14px" color="gray.600" className="coconat-regular-text">
                      After {STAKING_CONFIG.SEASON_1.LOCK_DURATION_DAYS} days, your tokens unlock and you can unstake them anytime.
                    </Text>
                  </Box>
                </HStack>

                {/* Mobile/Tablet view - Grid without arrows */}
                <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }} gap={6} pt={4} display={{ base: "grid", lg: "none" }}>
                  <Box>
                    <HStack mb={2} gap={3} align="center">
                      <Box
                        bg="teal.700"
                        color="white"
                        w="24px"
                        h="24px"
                        borderRadius="full"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="14px"
                        fontWeight="bold"
                        className="coconat-demi"
                        flexShrink={0}
                      >
                        1
                      </Box>
                      <Text fontSize="16px" color="teal.500" fontWeight="bold" className="coconat-demi">
                        Stake $WAND
                      </Text>
                    </HStack>
                    <Text fontSize="14px" color="gray.600" className="coconat-regular-text">
                      Deposit your {STAKING_CONFIG.SEASON_1.TOKEN_SYMBOL} tokens into the staking contract. Your tokens will be locked
                      for {STAKING_CONFIG.SEASON_1.LOCK_DURATION_DAYS} days.
                    </Text>
                  </Box>

                  <Box>
                    <HStack mb={2} gap={3} align="center">
                      <Box
                        bg="teal.700"
                        color="white"
                        w="24px"
                        h="24px"
                        borderRadius="full"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="14px"
                        fontWeight="bold"
                        className="coconat-demi"
                        flexShrink={0}
                      >
                        2
                      </Box>
                      <Text fontSize="16px" color="teal.500" fontWeight="bold" className="coconat-demi">
                        Earn Rewards
                      </Text>
                    </HStack>
                    <Text fontSize="14px" color="gray.600" className="coconat-regular-text">
                      Earn rewards based on the current APY. Rewards accumulate every second automatically.
                    </Text>
                  </Box>

                  <Box>
                    <HStack mb={2} gap={3} align="center">
                      <Box
                        bg="teal.700"
                        color="white"
                        w="24px"
                        h="24px"
                        borderRadius="full"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="14px"
                        fontWeight="bold"
                        className="coconat-demi"
                        flexShrink={0}
                      >
                        3
                      </Box>
                      <Text fontSize="16px" color="teal.500" fontWeight="bold" className="coconat-demi">
                        Compound or Harvest
                      </Text>
                    </HStack>
                    <Text fontSize="14px" color="gray.600" className="coconat-regular-text">
                      Compound your rewards to reinvest them and maximize gains, or harvest to claim them to your wallet.
                    </Text>
                  </Box>

                  <Box>
                    <HStack mb={2} gap={3} align="center">
                      <Box
                        bg="teal.700"
                        color="white"
                        w="24px"
                        h="24px"
                        borderRadius="full"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="14px"
                        fontWeight="bold"
                        className="coconat-demi"
                        flexShrink={0}
                      >
                        4
                      </Box>
                      <Text fontSize="16px" color="teal.500" fontWeight="bold" className="coconat-demi">
                        Unstake
                      </Text>
                    </HStack>
                    <Text fontSize="14px" color="gray.600" className="coconat-regular-text">
                      After {STAKING_CONFIG.SEASON_1.LOCK_DURATION_DAYS} days, your tokens unlock and you can unstake them anytime.
                    </Text>
                  </Box>
                </Grid>

                <Box pt={4}>
                  <Text fontSize="18px" color="gray.300" mb={4} className="coconat-demi">
                    Important Information
                  </Text>
                  <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }} gap={4}>
                    <Box
                      bg="gray.900/50"
                      p={4}
                      borderRadius="12px"
                      border="1px solid"
                      borderColor="gray.900"
                    >
                      <Text fontSize="12px" color="gray.600" mb={2} className="coconat-regular-text" textTransform="uppercase">
                        Total Reward Pool
                      </Text>
                      <Text fontSize="14px" color="gray.300" className="coconat-demi">
                        {formatTokenAmount(STAKING_CONFIG.SEASON_1.TOTAL_REWARD_POOL, 0)} {STAKING_CONFIG.SEASON_1.TOKEN_SYMBOL}
                      </Text>
                      <Text fontSize="12px" color="gray.600" mt={1} className="coconat-regular-text">
                        Over {STAKING_CONFIG.SEASON_1.CAMPAIGN_DURATION_DAYS} days
                      </Text>
                    </Box>

                    <Box
                      bg="gray.900/50"
                      p={4}
                      borderRadius="12px"
                      border="1px solid"
                      borderColor="gray.900"
                    >
                      <Text fontSize="12px" color="gray.600" mb={2} className="coconat-regular-text" textTransform="uppercase">
                        Lock Period
                      </Text>
                      <Text fontSize="14px" color="gray.300" className="coconat-demi">
                        {STAKING_CONFIG.SEASON_1.LOCK_DURATION_DAYS} days
                      </Text>
                      <Text fontSize="12px" color="gray.600" mt={1} className="coconat-regular-text">
                        From deposit
                      </Text>
                    </Box>

                    <Box
                      bg="gray.900/50"
                      p={4}
                      borderRadius="12px"
                      border="1px solid"
                      borderColor="gray.900"
                    >
                      <Text fontSize="12px" color="gray.600" mb={2} className="coconat-regular-text" textTransform="uppercase">
                        Maximum TVL
                      </Text>
                      <Text fontSize="14px" color="gray.300" className="coconat-demi">
                        {formatTokenAmount(STAKING_CONFIG.SEASON_1.MAX_TOTAL_STAKED, 0)} {STAKING_CONFIG.SEASON_1.TOKEN_SYMBOL}
                      </Text>
                      <Text fontSize="12px" color="gray.600" mt={1} className="coconat-regular-text">
                        Pool capacity
                      </Text>
                    </Box>

                    <Box
                      bg="gray.900/50"
                      p={4}
                      borderRadius="12px"
                      border="1px solid"
                      borderColor="gray.900"
                    >
                      <Text fontSize="12px" color="gray.600" mb={2} className="coconat-regular-text" textTransform="uppercase">
                        Dynamic APY
                      </Text>
                      <Text fontSize="14px" color="gray.300" className="coconat-demi">
                        Adjustable
                      </Text>
                      <Text fontSize="12px" color="gray.600" mt={1} className="coconat-regular-text">
                        Based on total value locked
                      </Text>
                    </Box>

                    <Box
                      bg="gray.900/50"
                      p={4}
                      borderRadius="12px"
                      border="1px solid"
                      borderColor="gray.900"
                    >
                      <Text fontSize="12px" color="gray.600" mb={2} className="coconat-regular-text" textTransform="uppercase">
                        Harvest Anytime
                      </Text>
                      <Text fontSize="14px" color="gray.300" className="coconat-demi">
                        No Penalty
                      </Text>
                      <Text fontSize="12px" color="gray.600" mt={1} className="coconat-regular-text">
                        Claim rewards when you want
                      </Text>
                    </Box>

                    <Box
                      bg="gray.900/50"
                      p={4}
                      borderRadius="12px"
                      border="1px solid"
                      borderColor="gray.900"
                    >
                      <Text fontSize="12px" color="gray.600" mb={2} className="coconat-regular-text" textTransform="uppercase">
                        Early Unstaking
                      </Text>
                      <Text fontSize="14px" color="gray.300" className="coconat-demi">
                        Not Possible
                      </Text>
                      <Text fontSize="12px" color="gray.600" mt={1} className="coconat-regular-text">
                        Full {STAKING_CONFIG.SEASON_1.LOCK_DURATION_DAYS} days lock required
                      </Text>
                    </Box>
                  </Grid>
                </Box>
              </VStack>
            </Collapsible.Content>
          </Box>
        </Collapsible.Root>

          {/* Transaction History Section */}
          <TransactionHistory />
        </>
        )}
        </VStack>
      </Box>
    </TransactionRefetchProvider>
  );
}
