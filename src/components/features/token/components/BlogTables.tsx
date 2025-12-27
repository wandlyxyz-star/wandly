"use client";

/**
 * Blog Tables Components
 * Chakra UI tables for Token Distribution and Summary
 */

import { Box, Table, HStack, IconButton, Link } from "@chakra-ui/react";
import { Tooltip } from "@/components/ui/tooltip";
import { Copy, Check, ExternalLink } from "lucide-react";
import { useState } from "react";

export const TokenDistributionTable = () => {
  return (
    <Box overflowX="auto" mt={5} mb={5} maxW="100%">
      <Table.Root size={{ base: "sm", md: "md" }} variant="outline">
        <Table.Header>
          <Table.Row bg="gray.900">
            <Table.ColumnHeader color="white" fontWeight="600" className="coconat-demi">
              Allocation
            </Table.ColumnHeader>
            <Table.ColumnHeader color="white" fontWeight="600" className="coconat-demi">
              Percentage
            </Table.ColumnHeader>
            <Table.ColumnHeader color="white" fontWeight="600" className="coconat-demi">
              Vesting Schedule
            </Table.ColumnHeader>
            <Table.ColumnHeader color="white" fontWeight="600" className="coconat-demi">
              Vesting Proof
            </Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Initial Liquidity
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              25%
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Fully unlocked at TGE
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              -
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Team
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              15%
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              1-year cliff + 12-month linear vesting
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              <Link
                href="https://app.sablier.com/vesting/stream/LK2-56-63/"
                target="_blank"
                rel="noopener noreferrer"
                display="inline-flex"
                alignItems="center"
                gap={1}
                color="#4fb3bf"
                _hover={{ textDecoration: 'underline' }}
              >
                <ExternalLink size={16} />
              </Link>
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Community Rewards
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              50%
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              24-month linear vesting
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              <Link
                href="https://app.sablier.com/vesting/stream/LK2-56-61/"
                target="_blank"
                rel="noopener noreferrer"
                display="inline-flex"
                alignItems="center"
                gap={1}
                color="#4fb3bf"
                _hover={{ textDecoration: 'underline' }}
              >
                <ExternalLink size={16} />
              </Link>
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Ecosystem Fund
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              10%
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              24-month linear vesting
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              <Link
                href="https://app.sablier.com/vesting/stream/LK2-56-62/"
                target="_blank"
                rel="noopener noreferrer"
                display="inline-flex"
                alignItems="center"
                gap={1}
                color="#4fb3bf"
                _hover={{ textDecoration: 'underline' }}
              >
                <ExternalLink size={16} />
              </Link>
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
    </Box>
  );
};

export const TaxMechanismTable = () => {
  return (
    <Box overflowX="auto" mt={5} mb={5} maxW="100%">
      <Table.Root size={{ base: "sm", md: "md" }} variant="outline">
        <Table.Header>
          <Table.Row bg="gray.900">
            <Table.ColumnHeader color="white" fontWeight="600" className="coconat-demi">
              Allocation
            </Table.ColumnHeader>
            <Table.ColumnHeader color="white" fontWeight="600" className="coconat-demi">
              Percentage of Tax
            </Table.ColumnHeader>
            <Table.ColumnHeader color="white" fontWeight="600" className="coconat-demi">
              Purpose
            </Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Liquidity Pool (WAND-WBNB)
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              40%
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Strengthen and deepen liquidity
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Treasury Wallet
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              40%
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Buyback & Burn, Real Yield, Community Initiatives
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Team Wallet
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              20%
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Development and growth of the project
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
    </Box>
  );
};

export const ArbitrageTiersTable = () => {
  return (
    <Box overflowX="auto" mt={5} mb={5} maxW="100%">
      <Table.Root size={{ base: "sm", md: "md" }} variant="outline">
        <Table.Header>
          <Table.Row bg="gray.900">
            <Table.ColumnHeader color="white" fontWeight="600" className="coconat-demi">
              Tier
            </Table.ColumnHeader>
            <Table.ColumnHeader color="white" fontWeight="600" className="coconat-demi">
              Required $WAND
            </Table.ColumnHeader>
            <Table.ColumnHeader color="white" fontWeight="600" className="coconat-demi">
              Opportunities Access
            </Table.ColumnHeader>
            <Table.ColumnHeader color="white" fontWeight="600" className="coconat-demi">
              Benefits
            </Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              👀 Free
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              0
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              1 opportunity
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Perfect for trying out the system
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              🔓 Basic
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              2,000
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              3 opportunities
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Priority sorting by profitability
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              👑 Premium
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              10,000
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Unlimited
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Full access to all opportunities, maximum profit potential
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
    </Box>
  );
};

export const SummaryTable = () => {
  const contractAddress = "0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9";
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(contractAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy address:", error);
    }
  };

  return (
    <Box overflowX="auto" mt={5} mb={5} maxW="100%">
      <Table.Root size={{ base: "sm", md: "md" }} variant="outline">
        <Table.Header>
          <Table.Row bg="gray.900">
            <Table.ColumnHeader color="white" fontWeight="600" className="coconat-demi">
              Attribute
            </Table.ColumnHeader>
            <Table.ColumnHeader color="white" fontWeight="600" className="coconat-demi">
              Detail
            </Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Token Name
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Wand
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Ticker
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              $WAND
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Contract Address
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              <HStack gap={2}>
                <Box
                  as="span"
                  display={{ base: "none", md: "inline" }}
                >
                  {contractAddress}
                </Box>
                <Box
                  as="span"
                  display={{ base: "inline", md: "none" }}
                >
                  {`${contractAddress.slice(0, 6)}...${contractAddress.slice(-4)}`}
                </Box>
                <Tooltip
                  content={copied ? "Address copied!" : "Click to copy"}
                  showArrow
                  open={copied ? true : undefined}
                  positioning={{ placement: "top" }}
                >
                  <IconButton
                    aria-label="Copy contract address"
                    size="xs"
                    variant="ghost"
                    onClick={handleCopy}
                    color={copied ? "teal.400" : "gray.400"}
                    _hover={{ color: "teal.300" }}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                  </IconButton>
                </Tooltip>
              </HStack>
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Total Supply
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              21,000,000
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Network
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              BNB Chain
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Utility
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Access, Rewards
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              Buy WAND
            </Table.Cell>
            <Table.Cell color="gray.200" className="coconat-regular-text">
              <a
                href="https://pancakeswap.finance/swap?inputCurrency=BNB&outputCurrency=0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#4fb3bf', textDecoration: 'underline' }}
              >
                PancakeSwap
              </a>
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
    </Box>
  );
};

export const SeasonOverviewCard = () => {
  return (
    <Box mt={5} mb={5}>
      <Box
        bg="transparent"
        border="1px solid"
        borderColor="border.subtle"
        borderRadius="12px"
        p={6}
      >
        <HStack gap={2} mb={4}>
          <Box
            fontSize="20px"
            fontWeight="600"
            color="gray.200"
            className="coconat-demi"
          >
            Season
          </Box>
          <Box
            bg="teal.700"
            color="white"
            w="28px"
            h="28px"
            borderRadius="full"
            display="flex"
            alignItems="center"
            justifyContent="center"
            fontSize="16px"
            fontWeight="bold"
            className="coconat-demi"
          >
            1
          </Box>
          <Box
            fontSize="20px"
            fontWeight="600"
            color="gray.200"
            className="coconat-demi"
          >
            Overview
          </Box>
        </HStack>
        <Box
          fontSize="14px"
          color="gray.400"
          mb={4}
          lineHeight="1.6"
          className="coconat-regular-text"
        >
          The $WAND Staking Season 1 is the first staking program where holders can earn rewards by locking their tokens.
        </Box>
        <Box
          as="ul"
          pl={4}
          fontSize="14px"
          color="gray.300"
          lineHeight="2"
          className="coconat-regular-text"
          css={{
            "& li": {
              marginBottom: "8px",
            },
            "& li strong": {
              color: "#14b8a6",
              fontWeight: "600",
            }
          }}
        >
          <li><strong>Duration:</strong> 30 days (from November 12, 2025)</li>
          <li><strong>Reward Pool:</strong> 28,000 $WAND distributed to stakers</li>
          <li><strong>Pool Cap:</strong> Maximum 1,000,000 $WAND can be staked</li>
          <li><strong>Lock Period:</strong> Tokens are locked for 30 days — no early unstaking</li>
        </Box>
      </Box>
    </Box>
  );
};

export const StakingCards = () => {
  return (
    <Box mt={5} mb={8}>
      <Box
        display="grid"
        gridTemplateColumns={{ base: "1fr", md: "repeat(4, 1fr)" }}
        gap={4}
      >
        {/* Card 1: Stake Your Tokens */}
        <Box
          bg="transparent"
          border="1px solid"
          borderColor="border.subtle"
          borderRadius="12px"
          p={6}
          transition="all 0.2s"
        >
          <Box
            bg="teal.700/20"
            border="2px solid"
            borderColor="teal.700"
            borderRadius="full"
            width="48px"
            height="48px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            mb={4}
          >
            <Box
              fontSize="24px"
              fontWeight="bold"
              color="teal.500"
              className="coconat-demi"
            >
              1
            </Box>
          </Box>
          <Box
            fontSize="18px"
            fontWeight="600"
            color="gray.200"
            mb={2}
            className="coconat-demi"
          >
            Stake Your Tokens
          </Box>
          <Box
            fontSize="14px"
            color="gray.400"
            lineHeight="1.6"
            className="coconat-regular-text"
          >
            Connect your wallet, enter the amount of $WAND you want to stake, and confirm the transaction. Your tokens will be locked for 30 days and start earning rewards from a pool of 28,000 $WAND.
          </Box>
        </Box>

        {/* Card 2: Earn Rewards */}
        <Box
          bg="transparent"
          border="1px solid"
          borderColor="border.subtle"
          borderRadius="12px"
          p={6}
          transition="all 0.2s"
        >
          <Box
            bg="teal.700/20"
            border="2px solid"
            borderColor="teal.700"
            borderRadius="full"
            width="48px"
            height="48px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            mb={4}
          >
            <Box
              fontSize="24px"
              fontWeight="bold"
              color="teal.500"
              className="coconat-demi"
            >
              2
            </Box>
          </Box>
          <Box
            fontSize="18px"
            fontWeight="600"
            color="gray.200"
            mb={2}
            className="coconat-demi"
          >
            Earn Rewards
          </Box>
          <Box
            fontSize="14px"
            color="gray.400"
            lineHeight="1.6"
            className="coconat-regular-text"
          >
            Earn $WAND rewards based on your share of the staking pool. With 28,000 $WAND in rewards distributed over 30 days, your earnings are proportional to your stake.
          </Box>
        </Box>

        {/* Card 3: Wait 30 Days */}
        <Box
          bg="transparent"
          border="1px solid"
          borderColor="border.subtle"
          borderRadius="12px"
          p={6}
          transition="all 0.2s"
        >
          <Box
            bg="teal.700/20"
            border="2px solid"
            borderColor="teal.700"
            borderRadius="full"
            width="48px"
            height="48px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            mb={4}
          >
            <Box
              fontSize="24px"
              fontWeight="bold"
              color="teal.500"
              className="coconat-demi"
            >
              3
            </Box>
          </Box>
          <Box
            fontSize="18px"
            fontWeight="600"
            color="gray.200"
            mb={2}
            className="coconat-demi"
          >
            Lock Period
          </Box>
          <Box
            fontSize="14px"
            color="gray.400"
            lineHeight="1.6"
            className="coconat-regular-text"
          >
            Your tokens remain locked for 30 days from November 12, 2025. During this period, you cannot unstake but continue earning rewards proportional to your stake.
          </Box>
        </Box>

        {/* Card 4: Claim Rewards */}
        <Box
          bg="transparent"
          border="1px solid"
          borderColor="border.subtle"
          borderRadius="12px"
          p={6}
          transition="all 0.2s"
        >
          <Box
            bg="teal.700/20"
            border="2px solid"
            borderColor="teal.700"
            borderRadius="full"
            width="48px"
            height="48px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            mb={4}
          >
            <Box
              fontSize="24px"
              fontWeight="bold"
              color="teal.500"
              className="coconat-demi"
            >
              4
            </Box>
          </Box>
          <Box
            fontSize="18px"
            fontWeight="600"
            color="gray.200"
            mb={2}
            className="coconat-demi"
          >
            Claim Rewards
          </Box>
          <Box
            fontSize="14px"
            color="gray.400"
            lineHeight="1.6"
            className="coconat-regular-text"
          >
            After the 30-day period ends on December 12, 2025, you can claim your accumulated $WAND rewards and unstake your original tokens.
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export const BuyWandButton = () => {
  const handleBuyWand = () => {
    window.open(
      "https://pancakeswap.finance/swap?inputCurrency=BNB&outputCurrency=0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9",
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <Box mt={6} mb={4}>
      <HStack gap={3} align="center">
        <Box
          fontSize="14px"
          color="gray.400"
          className="coconat-regular-text"
        >
          Don&apos;t have $WAND yet?
        </Box>
        <Box
          as="button"
          onClick={handleBuyWand}
          bg="teal.700"
          color="white"
          px={6}
          py={3}
          borderRadius="full"
          fontSize="16px"
          fontWeight="600"
          className="coconat-demi"
          border="none"
          cursor="pointer"
          transition="all 0.2s"
          _hover={{
            bg: "teal.600",
            transform: "translateY(-2px)",
            boxShadow: "0 4px 12px rgba(20, 184, 166, 0.4)",
          }}
          _active={{
            transform: "translateY(0)",
          }}
        >
          Buy $WAND
        </Box>
      </HStack>
    </Box>
  );
};
