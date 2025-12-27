"use client";

import { Box, VStack, HStack } from "@chakra-ui/react";
import { useAccount, useChainId } from "wagmi";
import { useWandBalance } from "@/hooks/useWandBalance";

const WAND_MAINNET_ADDRESS = "0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9";
const STAKING_MAINNET_ADDRESS = "0x4A34D85F93959E7bED8316047884254B275Ec52a";
const DEPLOYER_ADDRESS = "0x2740e64DA8Ae813C5779E2Ba0ADd4A984E97E67D";

export function DebugInfo() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { balance, balanceRaw, isLoading, isError } = useWandBalance();

  if (!isConnected) {
    return (
      <Box
        p={4}
        bg="orange.900/20"
        border="1px solid"
        borderColor="orange.500"
        borderRadius="md"
        fontSize="sm"
      >
        <Box fontWeight="bold" color="orange.400" mb={2}>
          🔍 Debug Info - Wallet Not Connected
        </Box>
        <Box color="fg.muted">Please connect your wallet to see debug information</Box>
      </Box>
    );
  }

  const isCorrectNetwork = chainId === 56;
  const isDeployerWallet = address?.toLowerCase() === DEPLOYER_ADDRESS.toLowerCase();

  return (
    <Box
      p={4}
      bg="gray.900"
      border="1px solid"
      borderColor="border.subtle"
      borderRadius="md"
      fontSize="sm"
      fontFamily="monospace"
    >
      <Box fontWeight="bold" color="teal.400" mb={3}>
        🔍 Debug Information
      </Box>

      <VStack align="stretch" gap={2}>
        {/* Network Info */}
        <HStack justify="space-between">
          <Box color="fg.muted">Network:</Box>
          <Box color={isCorrectNetwork ? "green.400" : "red.400"}>
            {chainId === 56 && "BSC Mainnet (56) ✅ Correct!"}
            {chainId === 97 && "BSC Testnet (97) ❌ Wrong!"}
            {chainId !== 56 && chainId !== 97 && `Chain ${chainId} ❌ Wrong!`}
          </Box>
        </HStack>

        {/* Connected Wallet */}
        <HStack justify="space-between">
          <Box color="fg.muted">Your Wallet:</Box>
          <Box color="fg" fontSize="xs">
            {address?.slice(0, 6)}...{address?.slice(-4)}
          </Box>
        </HStack>

        {/* Is Deployer */}
        <HStack justify="space-between">
          <Box color="fg.muted">Is Deployer Wallet:</Box>
          <Box color={isDeployerWallet ? "green.400" : "orange.400"}>
            {isDeployerWallet ? "✅ Yes (Has WAND)" : "⚠️ No (Different wallet)"}
          </Box>
        </HStack>

        {/* WAND Balance */}
        <HStack justify="space-between">
          <Box color="fg.muted">WAND Balance:</Box>
          <Box color={isLoading ? "yellow.400" : isError ? "red.400" : "green.400"}>
            {isLoading && "Loading..."}
            {isError && "Error loading"}
            {!isLoading && !isError && `${balance.toLocaleString()} WAND`}
          </Box>
        </HStack>

        {/* WAND Token Address */}
        <HStack justify="space-between">
          <Box color="fg.muted">WAND Token:</Box>
          <Box color="fg" fontSize="xs">
            {WAND_MAINNET_ADDRESS.slice(0, 6)}...{WAND_MAINNET_ADDRESS.slice(-4)}
          </Box>
        </HStack>

        {/* Staking Contract */}
        <HStack justify="space-between">
          <Box color="fg.muted">Staking Contract:</Box>
          <Box color="fg" fontSize="xs">
            {STAKING_MAINNET_ADDRESS.slice(0, 6)}...{STAKING_MAINNET_ADDRESS.slice(-4)}
          </Box>
        </HStack>

        {/* Deployer Wallet Reference */}
        <Box mt={2} p={2} bg="bg.subtle" borderRadius="md">
          <Box color="fg.muted" fontSize="xs" mb={1}>
            Deployer wallet (has ~999M WAND):
          </Box>
          <Box color="fg" fontSize="xs">
            {DEPLOYER_ADDRESS}
          </Box>
        </Box>

        {/* Solution */}
        {!isDeployerWallet && (
          <Box mt={2} p={2} bg="orange.900/20" borderRadius="md">
            <Box color="orange.400" fontSize="xs" fontWeight="bold" mb={1}>
              💡 Solution:
            </Box>
            <Box color="fg.muted" fontSize="xs">
              You&apos;re connected with a different wallet. To test staking:
              <br />
              1. Switch to the deployer wallet above, OR
              <br />
              2. Get some BNB, then send yourself some WAND from the deployer wallet
            </Box>
          </Box>
        )}

        {!isCorrectNetwork && (
          <Box mt={2} p={2} bg="red.900/20" borderRadius="md">
            <Box color="red.400" fontSize="xs" fontWeight="bold" mb={1}>
              ⚠️ Wrong Network!
            </Box>
            <Box color="fg.muted" fontSize="xs">
              Please switch to BSC Mainnet (Chain ID: 56) in your wallet
            </Box>
          </Box>
        )}
      </VStack>
    </Box>
  );
}
