"use client";

import {
  Box,
  VStack,
  Text,
  HStack,
  Icon,
  Button,
} from "@chakra-ui/react";
import { Wallet, AlertCircle, CheckCircle } from "lucide-react";
import { useAccount } from "wagmi";
import { useWandBalance } from "@/hooks/useWandBalance";
import { useWeb3Auth } from "@/contexts/Web3AuthContext";
import { ConnectWalletButton } from "@/components/common/ConnectWalletButton";
import { ACCESS_TIERS } from "@/components/features/arbitrage/utils/tierSystem";

interface Web3AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Web3AuthModal = ({ isOpen, onClose }: Web3AuthModalProps) => {
  const { isConnected } = useAccount();
  const { balance, hasSufficientBalance, isLoading: balanceLoading } = useWandBalance();
  const { isAuthenticated, login, isLoading: authLoading, error } = useWeb3Auth();

  if (!isOpen) return null;

  // Check requirements
  const hasWallet = isConnected;
  const hasEnoughTokens = hasSufficientBalance;
  const isAuthenticatedUser = isAuthenticated;

  const canAccess = hasWallet && hasEnoughTokens && isAuthenticatedUser;

  return (
    <Box
      position="fixed"
      top={0}
      left={0}
      right={0}
      bottom={0}
      bg="rgba(0, 0, 0, 0.9)"
      backdropFilter="blur(8px)"
      zIndex={9999}
      display="flex"
      alignItems="center"
      justifyContent="center"
      px={4}
    >
      <Box
        bg="gray.950/30"
        backdropFilter="blur(20px)"
        border="none"
        borderRadius="20px"
        p={8}
        maxW="500px"
        width="100%"
        boxShadow="0 25px 50px -12px rgba(0, 0, 0, 0.5)"
        position="relative"
        _before={{
          content: '""',
          position: "absolute",
          inset: 0,
          borderRadius: "20px",
          padding: "1px",
          background: "linear-gradient(90deg, rgba(255, 255, 255, 0.024) 0%, rgba(255, 255, 255, 0.08) 100%)",
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          pointerEvents: "none",
        }}
      >
        <VStack gap={6} align="stretch">
          {/* Header */}
          <VStack gap={2}>
            <Box
              bg="teal.500/10"
              p={4}
              borderRadius="12px"
              border="1px solid"
              borderColor="teal.500/30"
            >
              <Icon color="teal.500" boxSize={8}>
                <Wallet />
              </Icon>
            </Box>
            <Text
              fontSize="24px"
              className="coconat-demi"
              color="white"
              textAlign="center"
            >
              Access Arbitrage
            </Text>
            <Text
              fontSize="14px"
              color="gray.400"
              textAlign="center"
              className="coconat-regular-text"
            >
              Connect your wallet and hold $WAND tokens to access AI-powered arbitrage opportunities
            </Text>
            <Text
              fontSize="12px"
              color="gray.500"
              textAlign="center"
              className="coconat-regular-text"
              fontStyle="italic"
            >
              Note: Opportunity availability may vary
            </Text>
          </VStack>

          {/* Requirements Checklist */}
          <VStack gap={3} align="stretch">
            {/* Requirement 1: Connect Wallet */}
            <Box
              bg={hasWallet ? "teal.500/10" : "gray.800"}
              border="1px solid"
              borderColor={hasWallet ? "teal.500/30" : "gray.700"}
              borderRadius="8px"
              p={4}
            >
              <HStack justify="space-between">
                <HStack gap={3}>
                  <Icon
                    color={hasWallet ? "teal.500" : "gray.500"}
                    boxSize={5}
                  >
                    {hasWallet ? <CheckCircle /> : <AlertCircle />}
                  </Icon>
                  <Text
                    fontSize="sm"
                    className="coconat-regular-text"
                    color={hasWallet ? "white" : "gray.400"}
                  >
                    Connect Wallet
                  </Text>
                </HStack>
                {hasWallet && (
                  <Text
                    fontSize="xs"
                    color="teal.400"
                    className="commissioner-medium"
                  >
                    Connected
                  </Text>
                )}
              </HStack>
            </Box>

            {/* Requirement 2: $WAND Tiers */}
            <Box
              bg={hasEnoughTokens ? "teal.500/10" : "gray.800"}
              border="1px solid"
              borderColor={hasEnoughTokens ? "teal.500/30" : "gray.700"}
              borderRadius="8px"
              p={4}
            >
              <VStack gap={3} align="stretch">
                {/* Current Balance */}
                <HStack justify="space-between">
                  <HStack gap={3}>
                    <Icon
                      color={hasEnoughTokens ? "teal.500" : "gray.500"}
                      boxSize={5}
                    >
                      {hasEnoughTokens ? <CheckCircle /> : <AlertCircle />}
                    </Icon>
                    <Text
                      fontSize="sm"
                      className="coconat-regular-text"
                      color={hasEnoughTokens ? "white" : "gray.400"}
                    >
                      Your Balance
                    </Text>
                  </HStack>
                  {hasWallet && (
                    <Text
                      fontSize="xs"
                      color={hasEnoughTokens ? "teal.400" : "orange.400"}
                      className="commissioner-medium"
                    >
                      {balanceLoading
                        ? "Loading..."
                        : `${balance.toFixed(2)} $WAND`}
                    </Text>
                  )}
                </HStack>

                {/* Tier Information */}
                <VStack gap={1.5} align="stretch" pt={1}>
                  {/* FREE Tier */}
                  <HStack justify="space-between" fontSize="xs">
                    <HStack gap={2}>
                      <Box
                        w={2}
                        h={2}
                        borderRadius="full"
                        bg="teal.500"
                      />
                      <Text
                        color="teal.400"
                        className="coconat-regular-text"
                      >
                        Free (0 $WAND)
                      </Text>
                    </HStack>
                    <Text
                      color="teal.400"
                      className="commissioner-medium"
                    >
                      → {ACCESS_TIERS.FREE.maxOpportunities} opportunity
                    </Text>
                  </HStack>

                  {/* BASIC Tier */}
                  <HStack justify="space-between" fontSize="xs">
                    <HStack gap={2}>
                      <Box
                        w={2}
                        h={2}
                        borderRadius="full"
                        bg={balance >= ACCESS_TIERS.BASIC.minBalance ? "teal.500" : "gray.600"}
                      />
                      <Text
                        color={balance >= ACCESS_TIERS.BASIC.minBalance ? "teal.400" : "gray.500"}
                        className="coconat-regular-text"
                      >
                        {ACCESS_TIERS.BASIC.minBalance.toLocaleString()} $WAND
                      </Text>
                    </HStack>
                    <Text
                      color={balance >= ACCESS_TIERS.BASIC.minBalance ? "teal.400" : "gray.500"}
                      className="commissioner-medium"
                    >
                      → {ACCESS_TIERS.BASIC.maxOpportunities} opportunities
                    </Text>
                  </HStack>

                  {/* PREMIUM Tier */}
                  <HStack justify="space-between" fontSize="xs">
                    <HStack gap={2}>
                      <Box
                        w={2}
                        h={2}
                        borderRadius="full"
                        bg={balance >= ACCESS_TIERS.PREMIUM.minBalance ? "teal.500" : "gray.600"}
                      />
                      <Text
                        color={balance >= ACCESS_TIERS.PREMIUM.minBalance ? "teal.400" : "gray.500"}
                        className="coconat-regular-text"
                      >
                        {ACCESS_TIERS.PREMIUM.minBalance.toLocaleString()} $WAND
                      </Text>
                    </HStack>
                    <Text
                      color={balance >= ACCESS_TIERS.PREMIUM.minBalance ? "teal.400" : "gray.500"}
                      className="commissioner-medium"
                    >
                      → Unlimited opportunities
                    </Text>
                  </HStack>
                </VStack>
              </VStack>
            </Box>

            {/* Requirement 3: Authenticate */}
            <Box
              bg={isAuthenticatedUser ? "teal.500/10" : "gray.800"}
              border="1px solid"
              borderColor={isAuthenticatedUser ? "teal.500/30" : "gray.700"}
              borderRadius="8px"
              p={4}
            >
              <HStack justify="space-between">
                <HStack gap={3}>
                  <Icon
                    color={isAuthenticatedUser ? "teal.500" : "gray.500"}
                    boxSize={5}
                  >
                    {isAuthenticatedUser ? <CheckCircle /> : <AlertCircle />}
                  </Icon>
                  <Text
                    fontSize="sm"
                    className="coconat-regular-text"
                    color={isAuthenticatedUser ? "white" : "gray.400"}
                  >
                    Verify Access
                  </Text>
                </HStack>
                {isAuthenticatedUser && (
                  <Text
                    fontSize="xs"
                    color="teal.400"
                    className="commissioner-medium"
                  >
                    Verified
                  </Text>
                )}
              </HStack>
            </Box>
          </VStack>

          {/* Error Message */}
          {error && (
            <Box
              bg="red.500/10"
              border="1px solid"
              borderColor="red.500/30"
              borderRadius="8px"
              p={3}
            >
              <Text fontSize="sm" color="red.400" className="coconat-regular-text">
                {error}
              </Text>
            </Box>
          )}

          {/* Action Buttons */}
          <VStack gap={3}>
            {!hasWallet && (
              <ConnectWalletButton size="lg" fullWidth />
            )}

            {hasWallet && !hasEnoughTokens && (
              <Button
                size="lg"
                width="100%"
                bg="teal.700"
                color="white"
                _hover={{ bg: "teal.800" }}
                borderRadius="full"
                className="coconat-demi"
                onClick={() => window.open("https://pancakeswap.finance/swap?inputCurrency=BNB&outputCurrency=0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9", "_blank")}
              >
                Buy $WAND on PancakeSwap
              </Button>
            )}

            {hasWallet && hasEnoughTokens && !isAuthenticatedUser && (
              <Button
                size="lg"
                width="100%"
                bg="teal.700"
                color="white"
                _hover={{ bg: "teal.800" }}
                borderRadius="full"
                className="coconat-demi"
                onClick={login}
                loading={authLoading}
                loadingText="Verifying..."
              >
                Sign Message to Verify
              </Button>
            )}

            {canAccess && (
              <Button
                size="lg"
                width="100%"
                bg="teal.700"
                color="white"
                _hover={{ bg: "teal.800" }}
                borderRadius="full"
                className="coconat-demi"
                onClick={onClose}
              >
                Access Arbitrage
              </Button>
            )}
          </VStack>

          {/* Footer Info */}
          <Text
            fontSize="xs"
            color="gray.500"
            textAlign="center"
            className="coconat-regular-text"
          >
            Your wallet remains in your control. We never ask for your private keys.
          </Text>
        </VStack>
      </Box>
    </Box>
  );
};
