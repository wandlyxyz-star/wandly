"use client";

import { Box, HStack, VStack, Text, Icon } from "@chakra-ui/react";
import { TrendingUp, Crown, Zap, Star, Gift, Snowflake } from "lucide-react";
import { useTotalWandBalance } from "@/hooks/useTotalWandBalance";
import {
  getUserTier,
  getNextTier,
  getTierProgress,
  ACCESS_TIERS,
  isChristmasEvent,
} from "../utils/tierSystem";

export const AccessTierBadge = () => {
  const { totalBalance } = useTotalWandBalance();
  const isEventActive = isChristmasEvent();
  const currentTier = getUserTier(totalBalance);
  const nextTierInfo = getNextTier(totalBalance);
  const progress = getTierProgress(totalBalance);

  const getTierConfig = () => {
    switch (currentTier) {
      case "PREMIUM":
        return {
          bg: "rgba(195, 163, 75, 0.1)",
          border: "rgba(195, 163, 75, 0.3)",
          text: "#C3A34B",
          iconBg: "rgba(195, 163, 75, 0.5)",
          progressBg: "#C3A34B",
          icon: Crown,
        };
      case "BASIC":
        return {
          bg: "rgba(13, 148, 136, 0.1)",
          border: "rgba(13, 148, 136, 0.3)",
          text: "#0d9488",
          iconBg: "rgba(13, 148, 136, 0.5)",
          progressBg: "#0d9488",
          icon: Zap,
        };
      case "FREE":
      default:
        return {
          bg: "rgba(128, 128, 128, 0.1)",
          border: "rgba(128, 128, 128, 0.3)",
          text: "#9CA3AF",
          iconBg: "rgba(128, 128, 128, 0.5)",
          progressBg: "#9CA3AF",
          icon: Star,
        };
    }
  };

  const tierVisualConfig = getTierConfig();
  const TierIcon = tierVisualConfig.icon;
  const accessTierConfig = ACCESS_TIERS[currentTier];

  // Christmas Event Banner
  if (isEventActive) {
    return (
      <Box
        backgroundImage="linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('/misc/360_F_304991617_8bY2P4XKZ85BJy1yzw7TUzmm3Ysjg5Df.jpg')"
        backgroundSize="cover"
        backgroundPosition="center"
        border="2px solid"
        borderColor="#D34A5C"
        borderRadius="12px"
        p={5}
        w="100%"
        position="relative"
        overflow="hidden"
      >
        {/* Snowflakes with inline keyframes */}
        <style>
          {`
            @keyframes snowfall {
              0% { transform: translateY(0); opacity: 1; }
              100% { transform: translateY(120px); opacity: 0.3; }
            }
          `}
        </style>
        {[...Array(20)].map((_, i) => (
          <Box
            key={i}
            position="absolute"
            top="0"
            left={`${3 + i * 5}%`}
            width={`${2 + (i % 2)}px`}
            height={`${2 + (i % 2)}px`}
            bg="white"
            borderRadius="full"
            opacity={0.7}
            style={{
              animation: `snowfall ${2 + (i % 3) * 0.6}s linear infinite`,
              animationDelay: `${i * 0.2}s`,
              pointerEvents: "none",
            }}
            zIndex={0}
          />
        ))}
        <VStack align="stretch" gap={4} position="relative" zIndex={1}>
          {/* Christmas Header */}
          <HStack gap={4}>
            <Box
              bg="rgba(0, 0, 0, 0.3)"
              p={2}
              borderRadius="8px"
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              <Icon color="white">
                <Gift size={20} />
              </Icon>
            </Box>
            <VStack align="start" gap={1} flex={1}>
              <Text
                fontSize="md"
                fontWeight="800"
                color="#D4AF37"
                className="coconat-demi"
              >
                Xmas Event!
              </Text>
              <Text fontSize="sm" color="gray.200" className="coconat-regular-text">
                Unlimited arbitrage opportunities for everyone
              </Text>
            </VStack>
          </HStack>

          {/* Event Duration */}
          <Text color="gray.200" fontSize="xs" className="coconat-regular-text">
            Event runs until <Text as="span" color="#D4AF37" fontWeight="700">January 7th, 2026</Text> - Enjoy the holidays!
          </Text>
        </VStack>
      </Box>
    );
  }

  // Normal Tier Badge (when event is not active)
  return (
    <Box
      bg={tierVisualConfig.bg}
      border="1px solid"
      borderColor={tierVisualConfig.border}
      borderRadius="12px"
      p={4}
      position="relative"
      overflow="hidden"
      _before={{
        content: '""',
        position: "absolute",
        bottom: "-50px",
        right: "-50px",
        width: "300px",
        height: "200px",
        backgroundImage: "url('/icons/brand/wandly_element.svg')",
        backgroundSize: "contain",
        backgroundRepeat: "no-repeat",
        opacity: 0.15,
        zIndex: 0,
      }}
    >
      <VStack align="stretch" gap={3} position="relative" zIndex={1}>
        {/* Tier Header */}
        <HStack gap={4}>
          <Box
            bg={tierVisualConfig.iconBg}
            p={2}
            borderRadius="8px"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Icon color="white">
              <TierIcon size={20} />
            </Icon>
          </Box>
          <VStack align="start" gap={0} flex={1}>
            <Text
              fontSize="sm"
              fontWeight="700"
              color={tierVisualConfig.text}
              className="coconat-demi"
            >
              {accessTierConfig.name}
            </Text>
            <Text fontSize="xs" color="gray.500" className="coconat-regular-text">
              {currentTier === "FREE"
                ? "Access limited to 1 opportunity only"
                : currentTier === "BASIC"
                ? `Access to ${accessTierConfig.maxOpportunities} opportunities`
                : "Unlimited access to all opportunities"
              }
            </Text>
          </VStack>
        </HStack>

        {/* Progress to Next Tier */}
        {nextTierInfo && (
          <VStack align="stretch" gap={2}>
            {/* Progress Bar */}
            <Box
              w="100%"
              h="6px"
              bg="gray.800"
              borderRadius="full"
              overflow="hidden"
            >
              <Box
                w={`${progress}%`}
                h="100%"
                bg={tierVisualConfig.progressBg}
                transition="width 0.3s ease"
              />
            </Box>

            {/* Next Tier Info */}
            <HStack gap={1} color="gray.500" fontSize="xs">
              <Icon>
                <TrendingUp size={12} />
              </Icon>
              <Text className="coconat-regular-text">
                {nextTierInfo.tokensNeeded.toLocaleString()} more $WAND to unlock{" "}
                <Text as="span" fontWeight="600" color={nextTierInfo.tier === "BASIC" ? "#0d9488" : nextTierInfo.tier === "PREMIUM" ? "#C3A34B" : tierVisualConfig.text}>
                  {ACCESS_TIERS[nextTierInfo.tier].name}
                </Text>
                {currentTier === "FREE" && <Text as="span"> and access to <Text as="span" fontWeight="600" color="#0d9488">2 more</Text> opportunities</Text>}
                {currentTier === "BASIC" && <Text as="span"> and access to <Text as="span" fontWeight="600" color="#C3A34B">unlimited</Text> opportunities</Text>}
              </Text>
            </HStack>
          </VStack>
        )}

        {/* Max Tier Reached */}
        {!nextTierInfo && (
          <Text color="gray.500" fontSize="xs" className="coconat-regular-text">
            Maximum tier unlocked - Full access to all opportunities
          </Text>
        )}
      </VStack>
    </Box>
  );
};
