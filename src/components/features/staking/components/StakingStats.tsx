"use client";

import { Box, Grid, VStack, Skeleton, Text, HStack } from "@chakra-ui/react";
import { useStakingStats, useUserStaking } from "../hooks/useStaking";
import { STAKING_CONFIG, formatTokenAmount } from "@/config/staking.config";
import { useAccount } from "wagmi";

export function StakingStats() {
  const { stats, isLoading } = useStakingStats();
  const { isConnected } = useAccount();
  const { userData } = useUserStaking();

  if (isLoading) {
    return (
      <Grid templateColumns={{ base: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap={4}>
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} height="120px" borderRadius="12px" />
        ))}
      </Grid>
    );
  }

  if (!stats) {
    return (
      <Box
        bg="gray.950/30"
        borderRadius="20px"
        p={6}
        textAlign="center"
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
        <Text color="gray.600" fontSize="14px" className="coconat-regular-text">
          Unable to load staking statistics. Please check your network connection.
        </Text>
      </Box>
    );
  }

  const statItems = [
    {
      label: "Total Value Locked",
      value: formatTokenAmount(stats.totalStaked, 0),
      suffix: STAKING_CONFIG.SEASON_1.TOKEN_SYMBOL,
      color: "teal.500",
    },
    {
      label: "Current APY",
      value: "0%",  // Season #1 ended
      suffix: null,
      color: "gray.500",
    },
  ];

  return (
    <Grid templateColumns={{ base: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap={4}>
      {/* Stats Cards */}
      {statItems.map((stat, index) => (
        <Box
          key={index}
          bg="gray.950/30"
          border="1px solid"
          borderColor="gray.950/60"
          borderRadius="12px"
          p={{ base: 4, md: 5 }}
          position="relative"
          _hover={{
            borderColor: stat.color,
            transform: "translateY(-2px)",
            transition: "all 0.2s",
          }}
          _before={{
            content: '""',
            position: "absolute",
            inset: 0,
            borderRadius: "12px",
            padding: "1px",
            background: "linear-gradient(90deg, rgba(255, 255, 255, 0.024) 0%, rgba(255, 255, 255, 0.08) 100%)",
            backgroundAttachment: "fixed",
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            pointerEvents: "none",
          }}
        >
          <VStack align="stretch" gap={3}>
            <Text
              fontSize="11px"
              color="gray.600"
              fontWeight="medium"
              textTransform="uppercase"
              letterSpacing="wide"
              className="coconat-regular-text"
            >
              {stat.label}
            </Text>
            <Text fontSize="28px" fontWeight="bold" color={stat.color} className="coconat-demi">
              {stat.value}
              {stat.suffix && (
                <Text as="span" fontSize="16px" color="gray.600" ml={2}>
                  {stat.suffix}
                </Text>
              )}
            </Text>
          </VStack>
        </Box>
      ))}

      {/* Combined Progress Bars Card */}
      <Box
        gridColumn={{ base: "span 2", lg: "span 2" }}
        bg="gray.950/30"
        border="1px solid"
        borderColor="gray.950/60"
        borderRadius="12px"
        p={{ base: 4, md: 5 }}
        position="relative"
        _before={{
          content: '""',
          position: "absolute",
          inset: 0,
          borderRadius: "12px",
          padding: "1px",
          background: "linear-gradient(90deg, rgba(255, 255, 255, 0.024) 0%, rgba(255, 255, 255, 0.08) 100%)",
          backgroundAttachment: "fixed",
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          pointerEvents: "none",
        }}
      >
        <VStack align="stretch" gap={3}>
          <Text
            fontSize="11px"
            color="gray.600"
            fontWeight="medium"
            textTransform="uppercase"
            letterSpacing="wide"
            className="coconat-regular-text"
          >
            Pool Stats
          </Text>
          <VStack align="stretch" gap={3}>
            {/* TVL Fill Progress Bar */}
            <HStack align="center" gap={3} width="100%">
              <Text
                fontSize="11px"
                color="gray.700"
                fontWeight="medium"
                textTransform="uppercase"
                letterSpacing="wide"
                className="coconat-regular-text"
                minWidth="100px"
              >
                TVL Fill
              </Text>
              {/* Progress Bar */}
              <Box
                flex="1"
                h="6px"
                bg="gray.900"
                borderRadius="full"
                overflow="hidden"
              >
                <Box
                  h="full"
                  w={`${stats.tvlFillPercentage}%`}
                  bg="#0d9488"
                  borderRadius="full"
                  transition="width 0.3s ease"
                />
              </Box>
              <Text fontSize="12px" fontWeight="bold" color="#0d9488" minWidth="45px" textAlign="right">
                {stats.tvlFillPercentage.toFixed(STAKING_CONFIG.DISPLAY.MAX_FRACTION_DIGITS_PERCENTAGE)}%
              </Text>
            </HStack>

            {/* Season Status - Season 1 has ended */}
            <HStack align="center" gap={3} width="100%">
              <Text
                fontSize="11px"
                color="gray.700"
                fontWeight="medium"
                textTransform="uppercase"
                letterSpacing="wide"
                className="coconat-regular-text"
                minWidth="100px"
              >
                Season #1
              </Text>
              {/* Progress Bar */}
              <Box
                flex="1"
                h="6px"
                bg="gray.900"
                borderRadius="full"
                overflow="hidden"
              >
                <Box
                  h="full"
                  w="100%"
                  bg="#C3A34B"
                  borderRadius="full"
                  transition="width 0.3s ease"
                />
              </Box>
              <Text fontSize="12px" fontWeight="bold" color="#C3A34B" minWidth="45px" textAlign="right">
                Ended
              </Text>
            </HStack>
          </VStack>
        </VStack>
      </Box>
    </Grid>
  );
}
