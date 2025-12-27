"use client";

import { useState, useEffect } from "react";
import {
  Box,
  VStack,
  HStack,
  Button,
  Input,
  Text,
  Badge,
  Icon,
} from "@chakra-ui/react";
import { LuInfo } from "react-icons/lu";
import { useAccount } from "wagmi";
import {
  useWithdraw,
  useUserStaking,
} from "../hooks/useStaking";
import { useTransactionRefetch } from "@/contexts/TransactionRefetchContext";

// Season 1 has ended - staking is now disabled
const SEASON_1_ENDED = true;

export function StakeForm() {
  const { isConnected } = useAccount();
  const { userData, refetch: refetchUserData } = useUserStaking();
  const [amount, setAmount] = useState("");
  const { refetchTransactions, addOptimisticTransaction } = useTransactionRefetch();

  // Season 1 ended - only unstake operation
  const { withdraw, isPending: isUnstaking, isSuccess: unstakeSuccess, hash: withdrawHash } = useWithdraw();

  // Handle unstake success
  useEffect(() => {
    if (unstakeSuccess && withdrawHash) {
      console.log("Withdraw successful! Adding optimistic transaction");

      // Add optimistic transaction immediately
      addOptimisticTransaction({
        type: "Unstake",
        amount: amount,
        timestamp: new Date(),
        txHash: withdrawHash,
      });

      setAmount("");

      // Refetch to update balances and eventually get indexed transaction
      setTimeout(() => {
        console.log("First refetch attempt...");
        refetchUserData();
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unstakeSuccess, withdrawHash]);

  const handleMaxClick = () => {
    // Season 1 ended - only unstake is available
    setAmount(userData?.stakedAmount || "0");
  };

  const handleAmountChange = (value: string) => {
    setAmount(value);
  };

  const handleUnstake = () => {
    if (!amount || parseFloat(amount) <= 0) return;
    withdraw(amount);
  };

  // Check if user can unstake: must be unlocked (personal 30-day lock expired) AND have enough balance
  const canUnstake =
    userData?.isUnlocked &&
    (!amount || parseFloat(amount) <= parseFloat(userData?.stakedAmount || "0"));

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
          Connect your wallet to start staking
        </Text>
      </Box>
    );
  }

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
      <VStack align="stretch" gap={4} flex="1">
        {/* Header with Title and Lock Status Tag */}
        <HStack justify="space-between" align="center">
          <Text
            fontSize="lg"
            fontWeight="600"
            color="gray.300"
            className="coconat-demi"
          >
            Unstake $WAND
          </Text>
          {userData && !userData.isUnlocked ? (
            <Badge
              bg="rgba(211, 74, 92, 0.2)"
              color="#D34A5C"
              fontSize="11px"
              px={3}
              py={1}
              borderRadius="full"
              border="1px solid"
              borderColor="rgba(211, 74, 92, 0.3)"
            >
              {userData.daysRemaining > 0
                ? `Locked ${userData.daysRemaining}d`
                : `Locked ${userData.hoursRemaining}h`}
            </Badge>
          ) : (
            <Badge
              bg="teal.500/20"
              color="teal.300"
              fontSize="11px"
              px={3}
              py={1}
              borderRadius="full"
              border="1px solid"
              borderColor="teal.500/30"
            >
              Unlocked
            </Badge>
          )}
        </HStack>

        {/* Amount Input */}
        <Box>
          <HStack justify="space-between" mb={2}>
            <Text fontSize="12px" color="gray.600" className="coconat-regular-text">
              Amount
            </Text>
            <HStack gap={2}>
              <Text fontSize="12px" color="gray.600" className="coconat-regular-text">
                Staked:{" "}
                {parseFloat(userData?.stakedAmount || "0").toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                })}{" "}
                $WAND
              </Text>
              <Button
                size="xs"
                variant="ghost"
                onClick={handleMaxClick}
                bg="gray.900"
                color="teal.500"
                _hover={{ bg: "gray.800" }}
                borderRadius="md"
                fontSize="10px"
                px={2}
              >
                MAX
              </Button>
            </HStack>
          </HStack>

          <Input
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => {
              const value = e.target.value;
              // Allow only numbers and one decimal point
              if (value === "" || /^\d*\.?\d*$/.test(value)) {
                handleAmountChange(value);
              }
            }}
            placeholder="0.00"
            fontSize="2xl"
            textAlign="right"
            size="lg"
            bg="gray.900/50"
            border="2px solid"
            borderColor="gray.900"
            _focus={{ borderColor: "teal.500" }}
            color="gray.300"
          />
        </Box>

        {/* Lock Info - shows when user's tokens are still locked */}
        {userData && !userData.isUnlocked && (
          <VStack
            flex="1"
            align="stretch"
            gap={1}
            justify="center"
          >
            {userData.unlockTime && (
              <Text fontSize="14px" className="coconat-regular-text">
                <Text as="span" color="#C3A34B">Your Unlock Date: </Text>
                <Text as="span" color="gray.400">
                  {userData.unlockTime.toLocaleDateString()} at{" "}
                  {userData.unlockTime.toLocaleTimeString()}
                </Text>
              </Text>
            )}
            <Text fontSize="12px" color="gray.600" className="coconat-regular-text">
              Your tokens are locked for 30 days from your stake date.
              {userData.daysRemaining && userData.daysRemaining > 0
                ? ` ${userData.daysRemaining} days remaining.`
                : ` ${userData.hoursRemaining || 0} hours remaining.`}
            </Text>
          </VStack>
        )}

        {/* Auto-harvest Info Banner */}
        <HStack
          flex="1"
          bg="rgba(13, 148, 136, 0.1)"
          border="1px solid"
          borderColor="rgba(13, 148, 136, 0.2)"
          borderRadius="8px"
          px={3}
          py={2}
          gap={2}
          align="center"
        >
          <Icon color="teal.400" flexShrink={0}>
            <LuInfo size={16} />
          </Icon>
          <Text
            color="teal.300"
            fontSize="12px"
            className="coconat-regular-text"
          >
            Unstaking will automatically harvest your pending rewards.
          </Text>
        </HStack>

        {/* Unstake Button */}
        <Button
          onClick={handleUnstake}
          disabled={!canUnstake || isUnstaking}
          loading={isUnstaking}
          bg="#D34A5C"
          color="white"
          _hover={{ bg: "#B93D4D" }}
          _disabled={{ opacity: 0.5, cursor: "not-allowed" }}
          size="lg"
          width="full"
          borderRadius="full"
          className="coconat-demi"
        >
          {isUnstaking ? "Unstaking..." : "Unstake $WAND"}
        </Button>
      </VStack>
    </Box>
  );
}
