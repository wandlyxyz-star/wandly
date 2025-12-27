"use client";

import { Box, VStack, HStack, Button, Skeleton, Badge, Text } from "@chakra-ui/react";
import { useAccount } from "wagmi";
import { useUserStaking, useHarvest } from "../hooks/useStaking";
import { useEffect } from "react";
import { useTransactionRefetch } from "@/contexts/TransactionRefetchContext";

export function UserStakingInfo() {
  const { isConnected } = useAccount();
  const { userData, isLoading, refetch } = useUserStaking();
  const { harvest, isPending: isHarvestPending, isSuccess: isHarvestSuccess, hash: harvestHash } = useHarvest();
  const { refetchTransactions, addOptimisticTransaction } = useTransactionRefetch();

  // Handle harvest success
  useEffect(() => {
    if (isHarvestSuccess && harvestHash && userData) {
      console.log("Harvest successful! Adding optimistic transaction");

      // Add optimistic transaction immediately
      addOptimisticTransaction({
        type: "Harvest",
        amount: userData.pendingRewards,
        timestamp: new Date(),
        txHash: harvestHash,
      });

      // Refetch to update balances and eventually get indexed transaction
      setTimeout(() => {
        console.log("First refetch attempt...");
        refetch();
        refetchTransactions();
      }, 2000);

      setTimeout(() => {
        console.log("Second refetch attempt...");
        refetchTransactions();
      }, 5000);

      setTimeout(() => {
        console.log("Third refetch attempt...");
        refetchTransactions();
      }, 10000);
    }
  }, [isHarvestSuccess, harvestHash, userData, refetch, refetchTransactions, addOptimisticTransaction]);

  if (!isConnected) {
    return (
      <Box
        bg="gray.950/30"
        border="1px solid"
        borderColor="gray.950/60"
        borderRadius="20px"
        p={{ base: 6, md: 8 }}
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
        <Text color="gray.600" fontSize="16px" className="coconat-regular-text">
          Connect your wallet to view your staking information
        </Text>
      </Box>
    );
  }

  if (isLoading) {
    return <Skeleton height="350px" borderRadius="20px" />;
  }

  if (!userData || parseFloat(userData.stakedAmount) === 0) {
    return (
      <Box
        bg="gray.950/30"
        border="1px solid"
        borderColor="gray.950/60"
        borderRadius="20px"
        p={{ base: 6, md: 8 }}
        display="flex"
        alignItems="center"
        justifyContent="center"
        textAlign="center"
        minHeight="300px"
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
        <VStack gap={2}>
          <HStack gap={2} align="center">
            <Text color="gray.300" fontSize="18px" className="coconat-demi">
              Staking Season
            </Text>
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
            >
              1
            </Box>
            <Text color="gray.300" fontSize="18px" className="coconat-demi">
              Complete
            </Text>
          </HStack>
          <Text color="gray.600" fontSize="14px" className="coconat-regular-text">
            You have no staked tokens
          </Text>
        </VStack>
      </Box>
    );
  }

  const hasPendingRewards = parseFloat(userData.pendingRewards) > 0;

  return (
    <Box
      bg="gray.950/30"
      border="1px solid"
      borderColor="gray.950/60"
      borderRadius="20px"
      p={{ base: 4, md: 6 }}
      display="flex"
      flexDirection="column"
      height="100%"
      position="relative"
      overflow="hidden"
      _before={{
        content: '""',
        position: "absolute",
        top: "-200px",
        right: "-350px",
        width: "900px",
        height: "800px",
        backgroundImage: "url('/icons/brand/wandly_element.svg')",
        backgroundSize: "contain",
        backgroundRepeat: "no-repeat",
        opacity: 0.01,
        filter: "invert(1)",
        zIndex: 0,
      }}
      _after={{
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
        zIndex: 0,
      }}
    >
      <VStack align="stretch" gap={6} flex="1" position="relative" zIndex={1}>
        {/* Header */}
        <HStack justify="space-between" align="center">
          <Text fontSize="20px" color="gray.300" className="coconat-demi">
            Your Position
          </Text>
          <Badge
            bg="rgba(195, 163, 75, 0.2)"
            color="#C3A34B"
            fontSize="11px"
            px={3}
            py={1}
            borderRadius="full"
            border="1px solid"
            borderColor="rgba(195, 163, 75, 0.3)"
          >
            Season #1 Ended
          </Badge>
        </HStack>

        {/* Staked Amount */}
        <Box flex="1" display="flex" flexDirection="column" justifyContent="flex-start" mt={-2}>
          <Text fontSize="12px" color="gray.600" mb={3} className="coconat-regular-text">
            Staked Amount
          </Text>
          <Text fontSize="64px" fontWeight="bold" color="teal.500" className="coconat-demi" lineHeight="1">
            {parseFloat(userData.stakedAmount).toLocaleString(undefined, {
              maximumFractionDigits: 2,
            })}{" "}
            <Text as="span" fontSize="32px" color="gray.600">$WAND</Text>
          </Text>
        </Box>

        {/* Pending Rewards */}
        <Box
          bg="gray.900/50"
          p={4}
          borderRadius="12px"
          border="1px solid"
          borderColor="gray.900"
        >
          <HStack
            justify="space-between"
            align="center"
            width="full"
            gap={4}
          >
            <VStack align="start" gap={2} flex="1" minWidth={0}>
              <Text fontSize="12px" color="gray.600" className="coconat-regular-text">
                Pending Rewards
              </Text>
              <Text fontSize="24px" fontWeight="bold" color="teal.500" className="coconat-demi">
                {parseFloat(userData.pendingRewards).toLocaleString(undefined, {
                  maximumFractionDigits: 4,
                })}{" "}
                <Text as="span" fontSize="16px" color="gray.600">$WAND</Text>
              </Text>
            </VStack>
            <HStack gap={2} flexDirection={{ base: "column", lg: "row" }} flexShrink={0}>
              <Button
                onClick={() => harvest()}
                disabled={!hasPendingRewards || isHarvestPending}
                loading={isHarvestPending}
                bg="teal.700"
                color="white"
                _hover={{ bg: "teal.800" }}
                _disabled={{ opacity: 0.5, cursor: "not-allowed" }}
                borderRadius="full"
                size="sm"
                px={6}
                className="coconat-demi"
                minWidth="120px"
              >
                Harvest
              </Button>
            </HStack>
          </HStack>
        </Box>

        {/* Season End Info */}
        <VStack align="stretch" gap={1}>
          <Text fontSize="14px" className="coconat-regular-text">
            <Text as="span" color="#C3A34B">Season End Date: </Text>
            <Text as="span" color="gray.400">
              12/12/2025 at 17:22:04
            </Text>
          </Text>
          <Text fontSize="12px" color="gray.600" className="coconat-regular-text">
            Season #1 has ended. Rewards are no longer accumulating.
          </Text>
        </VStack>
      </VStack>
    </Box>
  );
}
