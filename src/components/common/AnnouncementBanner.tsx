"use client";

/**
 * Announcement Banner
 * Shows $WAND token live announcement with contract address and buy button
 */

import { Box, HStack, Text, Button, Icon } from "@chakra-ui/react";
import { Tooltip } from "@/components/ui/tooltip";
import { Sparkles, Copy, ExternalLink } from "lucide-react";
import { useState } from "react";

const CONTRACT_ADDRESS = "0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9";
const BUY_TOKEN_URL = "https://pancakeswap.finance/swap?inputCurrency=BNB&outputCurrency=0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9";

export const AnnouncementBanner = () => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(CONTRACT_ADDRESS);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy address:", error);
    }
  };

  const handleBuyToken = () => {
    window.open(BUY_TOKEN_URL, "_blank", "noopener,noreferrer");
  };

  // Truncate address for display: 0x1234...7890
  const truncatedAddress = `${CONTRACT_ADDRESS.slice(0, 6)}...${CONTRACT_ADDRESS.slice(-4)}`;

  return (
    <Box
      bg="linear-gradient(90deg, #0f766e 0%, #14b8a6 100%)"
      border="1px solid"
      borderColor="teal.600"
      py={3}
      px={6}
      mx={{ base: 4, lg: 8 }}
      my={6}
      borderRadius="full"
      position="relative"
      overflow="hidden"
      boxShadow="0 0 10px rgba(20, 184, 166, 0.3), 0 0 20px rgba(20, 184, 166, 0.2)"
      css={{
        '@keyframes bannerGlow': {
          '0%, 100%': {
            boxShadow: '0 0 10px rgba(20, 184, 166, 0.3), 0 0 20px rgba(20, 184, 166, 0.2), 0 0 30px rgba(20, 184, 166, 0.1)',
          },
          '50%': {
            boxShadow: '0 0 20px rgba(20, 184, 166, 0.6), 0 0 40px rgba(20, 184, 166, 0.4), 0 0 60px rgba(20, 184, 166, 0.3), 0 0 80px rgba(20, 184, 166, 0.2)',
          },
        },
        animation: 'bannerGlow 3s ease-in-out infinite',
      }}
    >
      {/* Animated background pattern */}
      <Box
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        opacity={0.1}
        bgImage="radial-gradient(circle, white 1px, transparent 1px)"
        bgSize="20px 20px"
      />

      <HStack
        justify="center"
        align="center"
        gap={4}
        flexWrap="wrap"
        position="relative"
        zIndex={1}
      >
        {/* Icon + Message */}
        <HStack gap={2}>
          <Icon color="white">
            <Sparkles size={20} />
          </Icon>
          <Text
            fontSize={{ base: "sm", md: "md" }}
            fontWeight="600"
            color="white"
            className="coconat-demi"
          >
            $WAND is now live!
          </Text>
        </HStack>

        {/* Contract Address with Copy Button */}
        <Tooltip
          content={isCopied ? "Address copied!" : "Click to copy"}
          showArrow
          open={isCopied ? true : undefined}
          positioning={{ placement: "bottom" }}
        >
          <HStack
            gap={2}
            bg="rgba(0, 0, 0, 0.2)"
            px={3}
            py={1.5}
            borderRadius="full"
            cursor="pointer"
            onClick={handleCopyAddress}
            _hover={{ bg: "rgba(0, 0, 0, 0.3)" }}
            transition="all 0.2s"
          >
            <Text
              fontSize={{ base: "xs", md: "sm" }}
              color="white"
              fontFamily="mono"
              className="commissioner-medium"
            >
              {truncatedAddress}
            </Text>
            <Icon color="white" size="sm">
              {isCopied ? <Copy size={14} fill="white" /> : <Copy size={14} />}
            </Icon>
          </HStack>
        </Tooltip>

        {/* Buy Token Button */}
        <Button
          size="sm"
          bg="white"
          color="teal.700"
          fontWeight="600"
          className="coconat-demi"
          onClick={handleBuyToken}
          _hover={{ bg: "gray.100" }}
          px={4}
          py={2}
          borderRadius="full"
          gap={2}
        >
          <Text fontSize={{ base: "xs", md: "sm" }}>Buy $WAND</Text>
          <Icon size="sm">
            <ExternalLink size={14} />
          </Icon>
        </Button>
      </HStack>
    </Box>
  );
};
