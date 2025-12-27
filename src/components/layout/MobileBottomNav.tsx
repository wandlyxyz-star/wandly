"use client";

import { Box, HStack, VStack, Icon, Text } from "@chakra-ui/react";
import { useNavigation } from "@/hooks/useNavigation";

export const MobileBottomNav = () => {
  const { mainItems, bottomItems, setActive } = useNavigation();

  // Combine first 4 mainItems (Market, Calendar, Arbitrage, Staking) with bottomItems (docs)
  const navItems = [...mainItems.slice(0, 4), ...bottomItems];

  return (
    <Box
      position="fixed"
      bottom={0}
      left={0}
      right={0}
      zIndex={1100}
      bg="bg.canvas/90"
      backdropFilter="blur(12px)"
      borderTop="1px solid"
      borderColor="border.subtle"
      display={{ base: "block", lg: "none" }}
      px={2}
      py={2.5}
      paddingBottom="calc(env(safe-area-inset-bottom) + 12px)"
    >
      <HStack justify="space-around" align="center" maxW="100%" overflow="visible">
        {navItems.map((item) => (
          <VStack
            key={item.id}
            gap={1}
            cursor={item.comingSoon ? "default" : "pointer"}
            onClick={() => !item.comingSoon && setActive(item.id)}
            opacity={item.comingSoon ? 0.4 : 1}
            filter={item.comingSoon ? "blur(3px)" : "none"}
            pointerEvents={item.comingSoon ? "none" : "auto"}
            transition="all 0.2s"
            _active={{
              transform: "scale(0.95)",
            }}
            flex={1}
            maxW="20%"
            py={1.5}
            position="relative"
          >
            <Box position="relative">
              <Icon
                color={item.active ? "colorPalette.500" : "fg.muted"}
                boxSize={item.active ? 6 : 5}
                transition="all 0.2s"
              >
                <item.icon />
              </Icon>
              {item.id === "arbitrage" && (
                <Box
                  position="absolute"
                  top="-4px"
                  right="-8px"
                  bg="teal.700"
                  color="white"
                  px={1.5}
                  py={0.5}
                  borderRadius="4px"
                  fontSize="8px"
                  fontWeight="700"
                  letterSpacing="0.3px"
                  boxShadow="0 0 5px rgba(153, 246, 228, 0.3), 0 0 10px rgba(153, 246, 228, 0.2)"
                  css={{
                    '@keyframes glow': {
                      '0%, 100%': {
                        boxShadow: '0 0 5px rgba(153, 246, 228, 0.3), 0 0 10px rgba(153, 246, 228, 0.2), 0 0 15px rgba(153, 246, 228, 0.1)',
                      },
                      '50%': {
                        boxShadow: '0 0 15px rgba(153, 246, 228, 0.8), 0 0 30px rgba(153, 246, 228, 0.6), 0 0 45px rgba(153, 246, 228, 0.4)',
                      },
                    },
                    animation: 'glow 3s ease-in-out infinite',
                  }}
                >
                  HOT
                </Box>
              )}
            </Box>
            <Text
              fontSize="xs"
              fontWeight={item.active ? "600" : "400"}
              color={item.active ? "colorPalette.500" : "fg.muted"}
              textAlign="center"
              lineHeight="1.4"
              lineClamp={1}
              overflow="visible"
            >
              {item.label}
            </Text>
          </VStack>
        ))}
      </HStack>
    </Box>
  );
};