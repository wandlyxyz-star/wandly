"use client";

import {
  Box,
  VStack,
  Text,
  Button,
  HStack,
  Icon,
  Link,
  Spinner,
} from "@chakra-ui/react";
import { Wallet, ExternalLink, Lock, Clock } from "lucide-react";
import { useAccount } from "wagmi";
import { useWeb3Auth } from "@/contexts/Web3AuthContext";
import { useTotalWandBalance } from "@/hooks/useTotalWandBalance";
import { ConnectWalletButton } from "@/components/common/ConnectWalletButton";
import { ACCESS_TIERS, isChristmasEvent } from "../utils/tierSystem";

const PANCAKESWAP_WAND_POOL = "https://pancakeswap.finance/swap?inputCurrency=BNB&outputCurrency=0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9"; // $WAND token on BSC

interface ArbitrageAccessGateProps {
  children: React.ReactNode;
}

export const ArbitrageAccessGate = ({ children }: ArbitrageAccessGateProps) => {
  const { isConnected } = useAccount();
  const { isAuthenticated, isLoading: authLoading } = useWeb3Auth();
  const { totalBalance, walletBalance, stakedBalance, isLoading: balanceLoading } = useTotalWandBalance();

  // Check if Christmas event is active
  const isEventActive = isChristmasEvent();

  // During Christmas event, bypass ALL checks - free access for everyone
  if (isEventActive) {
    return <>{children}</>;
  }

  // User has sufficient balance if they have at least minimum (FREE tier = 0)
  const hasSufficientBalance = totalBalance >= ACCESS_TIERS.FREE.minBalance;

  // Determine if we should show the modal
  const shouldShowModal =
    !isConnected || // Not connected
    authLoading || // Authenticating
    balanceLoading || // Loading balance
    (isConnected && !balanceLoading && !hasSufficientBalance); // Insufficient balance

  // Render modal content based on state
  const renderModalContent = () => {
    // Case 1: Wallet connected but authenticating (waiting for signature)
    if (isConnected && authLoading) {
      return (
        <VStack gap={6} textAlign="center" py={6}>
          {/* Spinner */}
          <Spinner size="xl" color="teal.400" />

          {/* Title */}
          <VStack gap={2}>
            <Text
              fontSize="28px"
              letterSpacing="-0.02em"
              color="gray.200"
              className="coconat-demi"
            >
              Authenticating...
            </Text>
            <Text
              color="gray.500"
              fontSize="16px"
              maxW="500px"
              className="coconat-regular-text"
            >
              Please sign the message in your wallet to complete authentication
            </Text>
          </VStack>

          {/* Info */}
          <Box
            bg="teal.500/10"
            border="1px solid"
            borderColor="teal.500/30"
            borderRadius="12px"
            p={4}
            maxW="500px"
          >
            <Text fontSize="sm" color="teal.300" className="coconat-regular-text">
              This signature is used to verify your wallet ownership and doesn&apos;t cost any gas fees.
            </Text>
          </Box>
        </VStack>
      );
    }

    // Case 2: Loading balance
    if (isConnected && balanceLoading) {
      return (
        <VStack gap={6} textAlign="center" py={6}>
          <Spinner size="xl" color="teal.400" />
          <VStack gap={2}>
            <Text
              fontSize="28px"
              letterSpacing="-0.02em"
              color="gray.200"
              className="coconat-demi"
            >
              Loading your balance...
            </Text>
            <Text
              color="gray.500"
              fontSize="16px"
              maxW="500px"
              className="coconat-regular-text"
            >
              Please wait while we check your $WAND token balance
            </Text>
          </VStack>
        </VStack>
      );
    }

    // Case 3: Wallet connected but insufficient balance
    if (isConnected && !balanceLoading && !hasSufficientBalance) {
      return (
        <VStack gap={6} textAlign="center" py={6}>
          {/* Wallet Icon */}
          <Box
            bg="orange.500/10"
            borderRadius="full"
            p={4}
            border="2px solid"
            borderColor="orange.500/30"
          >
            <Icon color="orange.400" boxSize={8}>
              <Wallet size={32} />
            </Icon>
          </Box>

          {/* Title */}
          <VStack gap={2}>
            <Text
              fontSize="28px"
              letterSpacing="-0.02em"
              color="gray.200"
              className="coconat-demi"
            >
              Insufficient Balance
            </Text>
            <Text
              color="gray.500"
              fontSize="16px"
              maxW="500px"
              className="coconat-regular-text"
            >
              You need more $WAND tokens to access arbitrage opportunities
            </Text>
            <Text
              fontSize="12px"
              color="gray.600"
              fontStyle="italic"
              className="coconat-regular-text"
            >
              Note: Opportunity availability may vary
            </Text>
          </VStack>

          {/* Current Balance */}
          <Box
            bg="gray.800/50"
            border="1px solid"
            borderColor="gray.700"
            borderRadius="12px"
            p={6}
            maxW="400px"
            w="100%"
          >
            <VStack gap={3}>
              <Text
                fontSize="sm"
                color="gray.400"
                fontWeight="600"
                className="coconat-demi"
              >
                Your Total Balance:
              </Text>
              <Text
                fontSize="36px"
                color="orange.400"
                fontWeight="700"
                className="coconat-demi"
              >
                {totalBalance.toLocaleString()} $WAND
              </Text>
              {stakedBalance > 0 && (
                <VStack gap={1} fontSize="xs" color="gray.500">
                  <Text className="coconat-regular-text">
                    Wallet: {walletBalance.toLocaleString()} $WAND
                  </Text>
                  <Text className="coconat-regular-text">
                    Staked: {stakedBalance.toLocaleString()} $WAND
                  </Text>
                </VStack>
              )}
            </VStack>
          </Box>

          {/* Tier Information */}
          <Box
            bg="gray.800/50"
            border="1px solid"
            borderColor="gray.700"
            borderRadius="12px"
            p={4}
            maxW="400px"
            w="100%"
          >
            <VStack gap={3} align="stretch">
              <Text
                fontSize="sm"
                color="gray.400"
                fontWeight="600"
                className="coconat-demi"
                textAlign="center"
              >
                Access Tiers:
              </Text>

              {/* FREE Tier */}
              <HStack justify="space-between">
                <HStack gap={2}>
                  <Box
                    w={2}
                    h={2}
                    borderRadius="full"
                    bg="teal.500"
                  />
                  <Text fontSize="sm" color="teal.400" className="coconat-regular-text">
                    Free (0 $WAND)
                  </Text>
                </HStack>
                <Text fontSize="sm" color="teal.400" className="coconat-regular-text">
                  → {ACCESS_TIERS.FREE.maxOpportunities} opportunity
                </Text>
              </HStack>

              {/* BASIC Tier */}
              <HStack justify="space-between">
                <HStack gap={2}>
                  <Box
                    w={2}
                    h={2}
                    borderRadius="full"
                    bg={totalBalance >= ACCESS_TIERS.BASIC.minBalance ? "teal.500" : "gray.600"}
                  />
                  <Text fontSize="sm" color={totalBalance >= ACCESS_TIERS.BASIC.minBalance ? "teal.400" : "gray.500"} className="coconat-regular-text">
                    {ACCESS_TIERS.BASIC.minBalance.toLocaleString()} $WAND
                  </Text>
                </HStack>
                <Text fontSize="sm" color={totalBalance >= ACCESS_TIERS.BASIC.minBalance ? "teal.400" : "gray.500"} className="coconat-regular-text">
                  → {ACCESS_TIERS.BASIC.maxOpportunities} opportunities
                </Text>
              </HStack>

              {/* PREMIUM Tier */}
              <HStack justify="space-between">
                <HStack gap={2}>
                  <Box
                    w={2}
                    h={2}
                    borderRadius="full"
                    bg={totalBalance >= ACCESS_TIERS.PREMIUM.minBalance ? "teal.500" : "gray.600"}
                  />
                  <Text fontSize="sm" color={totalBalance >= ACCESS_TIERS.PREMIUM.minBalance ? "teal.400" : "gray.500"} className="coconat-regular-text">
                    {ACCESS_TIERS.PREMIUM.minBalance.toLocaleString()} $WAND
                  </Text>
                </HStack>
                <Text fontSize="sm" color={totalBalance >= ACCESS_TIERS.PREMIUM.minBalance ? "teal.400" : "gray.500"} className="coconat-regular-text">
                  → Unlimited opportunities
                </Text>
              </HStack>
            </VStack>
          </Box>

          {/* Buy Button */}
          <Link href={PANCAKESWAP_WAND_POOL} target="_blank" rel="noopener noreferrer" _hover={{ textDecoration: "none" }}>
            <Button
              size="lg"
              bg="teal.700"
              color="white"
              _hover={{ bg: "teal.800" }}
              borderRadius="full"
              className="coconat-demi"
            >
              <HStack gap={2}>
                <Text>Buy $WAND on PancakeSwap</Text>
                <Icon>
                  <ExternalLink size={16} />
                </Icon>
              </HStack>
            </Button>
          </Link>
        </VStack>
      );
    }

    // Case 4: Wallet not connected (default)
    return (
      <VStack gap={6} textAlign="center" py={6}>
        {/* Lock Icon */}
        <Box
          bg="teal.500/10"
          borderRadius="full"
          p={4}
          border="2px solid"
          borderColor="teal.500/30"
        >
          <Icon color="teal.400" boxSize={8}>
            <Lock size={32} />
          </Icon>
        </Box>

        {/* Title */}
        <VStack gap={2}>
          <Text
            fontSize="28px"
            letterSpacing="-0.02em"
            color="gray.200"
            className="coconat-demi"
          >
            Access Required
          </Text>
          <Text
            color="gray.500"
            fontSize="16px"
            maxW="500px"
            className="coconat-regular-text"
          >
            Connect your wallet and hold $WAND tokens to access
            AI-powered arbitrage opportunities
          </Text>
          <Text
            fontSize="12px"
            color="gray.600"
            fontStyle="italic"
            className="coconat-regular-text"
          >
            Note: Opportunity availability may vary
          </Text>
        </VStack>

        {/* Access Tiers */}
        <VStack
          gap={4}
          align="stretch"
          bg="gray.800/50"
          border="1px solid"
          borderColor="gray.700"
          borderRadius="12px"
          p={6}
          maxW="500px"
          w="100%"
        >
          <Text
            fontSize="sm"
            color="gray.400"
            fontWeight="600"
            className="coconat-demi"
          >
            Access Tiers:
          </Text>

          {/* FREE Tier - 0 WAND */}
          <HStack justify="space-between">
            <HStack gap={3}>
              <Box
                bg="teal.500/20"
                borderRadius="full"
                w="8px"
                h="8px"
              />
              <Text fontSize="sm" color="gray.300" className="coconat-regular-text">
                <Text as="span" fontWeight="600" color="teal.300">Free (0 $WAND)</Text>
              </Text>
            </HStack>
            <Text fontSize="sm" color="gray.400" className="coconat-regular-text">
              → {ACCESS_TIERS.FREE.maxOpportunities} opportunity
            </Text>
          </HStack>

          {/* BASIC Tier - 2,000 WAND */}
          <HStack justify="space-between">
            <HStack gap={3}>
              <Box
                bg="teal.500/20"
                borderRadius="full"
                w="8px"
                h="8px"
              />
              <Text fontSize="sm" color="gray.300" className="coconat-regular-text">
                <Text as="span" fontWeight="600" color="teal.300">{ACCESS_TIERS.BASIC.minBalance.toLocaleString()} $WAND</Text>
              </Text>
            </HStack>
            <Text fontSize="sm" color="gray.400" className="coconat-regular-text">
              → {ACCESS_TIERS.BASIC.maxOpportunities} opportunities
            </Text>
          </HStack>

          {/* PREMIUM Tier - 10,000 WAND */}
          <HStack justify="space-between">
            <HStack gap={3}>
              <Box
                bg="teal.500/20"
                borderRadius="full"
                w="8px"
                h="8px"
              />
              <Text fontSize="sm" color="gray.300" className="coconat-regular-text">
                <Text as="span" fontWeight="600" color="teal.300">{ACCESS_TIERS.PREMIUM.minBalance.toLocaleString()} $WAND</Text>
              </Text>
            </HStack>
            <Text fontSize="sm" color="gray.400" className="coconat-regular-text">
              → Unlimited opportunities
            </Text>
          </HStack>
        </VStack>

        {/* Action Buttons */}
        <HStack gap={4} mt={4}>
          <ConnectWalletButton size="lg" variant="solid" />

          <Link href={PANCAKESWAP_WAND_POOL} target="_blank" rel="noopener noreferrer" _hover={{ textDecoration: "none" }}>
            <Button
              size="lg"
              variant="outline"
              borderColor="teal.500"
              color="teal.300"
              _hover={{ bg: "teal.500/10" }}
              borderRadius="full"
              className="coconat-demi"
            >
              <HStack gap={2}>
                <Text>Buy $WAND</Text>
                <Icon>
                  <ExternalLink size={16} />
                </Icon>
              </HStack>
            </Button>
          </Link>
        </HStack>
      </VStack>
    );
  };

  if (shouldShowModal) {
    return (
      <Box
        position="relative"
        width="100%"
        minH="calc(100vh - 80px)"
        display="flex"
        alignItems="center"
        justifyContent="center"
        p={4}
      >
        {/* Modal Content */}
        <Box
          maxW="600px"
          w="100%"
          bg="gray.900"
          border="1px solid"
          borderColor="gray.700"
          borderRadius="16px"
          p={8}
          boxShadow="0 20px 60px rgba(0, 0, 0, 0.5)"
          maxH="90vh"
          overflowY="auto"
        >
          {renderModalContent()}
        </Box>
      </Box>
    );
  }

  // All requirements met → Show page content
  return <>{children}</>;
};
