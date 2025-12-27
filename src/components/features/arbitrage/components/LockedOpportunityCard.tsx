import { Box, HStack, VStack, Text, Stack, Badge, Icon, Link } from "@chakra-ui/react";
import { TrendingUp, Lock } from "lucide-react";
import { MarketCard } from "./MarketCard";

const PANCAKESWAP_WAND_POOL = "https://pancakeswap.finance/swap?inputCurrency=BNB&outputCurrency=0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9";

// Mock data for locked opportunity
const MOCK_OPPORTUNITY = {
  buy_yes: {
    platform: "Kalshi",
    market_id: "mock-kalshi-btc-100k",
    market_title: "Will Bitcoin hit $100,000 by end of 2025?",
    price: 0.42,
    liquidity: 125000,
    volume_24h: 45000,
    url: "#",
  },
  buy_no: {
    platform: "Polymarket",
    market_id: "mock-polymarket-btc-100k",
    market_title: "Will Bitcoin reach $100k by 2025?",
    price: 0.52,
    liquidity: 89000,
    volume_24h: 32000,
    url: "#",
  },
  financials: {
    profit_percentage: 6.5,
  },
};

interface LockedOpportunityCardProps {
  currentTier: "FREE" | "BASIC" | "PREMIUM";
  nextTierName: string;
  tokensNeeded: number;
  tokensNeededForFull?: number;
}

export const LockedOpportunityCard = ({ currentTier, nextTierName, tokensNeeded, tokensNeededForFull }: LockedOpportunityCardProps) => {
  const isFree = currentTier === "FREE";
  return (
    <Box
      position="relative"
      transition="all 0.2s"
      borderRadius="20px"
      h="100%"
      minH="400px"
    >
      {/* Blurred wrapper for entire card */}
      <Box
        filter="blur(7px)"
        opacity={0.1}
        pointerEvents="none"
        h="100%"
      >
        <Box
          bg="gray.950/30"
          border="2px solid"
          borderColor="gray.950/60"
          borderRadius="20px"
          overflow="hidden"
          h="100%"
          display="flex"
          flexDirection="column"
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
          <Box p={{ base: 4, md: 6 }} flex="1">
        {/* Profit badge */}
        <HStack justify="space-between" align="center" mb={6}>
          <Text fontSize="lg" color="gray.400" className="coconat-demi">
            Opportunity #?
          </Text>
          <Badge
            colorPalette="teal"
            fontSize="lg"
            px={3}
            py={1}
            borderRadius="8px"
            className="coconat-demi"
          >
            <HStack gap={1}>
              <TrendingUp size={18} />
              <Text>{MOCK_OPPORTUNITY.financials.profit_percentage.toFixed(2)}% Profit</Text>
            </HStack>
          </Badge>
        </HStack>

        {/* Market cards side by side */}
        <Stack
          direction={{ base: "column", md: "row" }}
          gap={4}
          mb={6}
          align="stretch"
        >
          <MarketCard
            type="yes"
            market={MOCK_OPPORTUNITY.buy_yes}
            platformColor="#39BE89"
          />

          {/* Plus sign between cards (desktop only) */}
          <Box
            display={{ base: "none", md: "flex" }}
            alignItems="center"
            justifyContent="center"
            minW="40px"
          >
            <Text fontSize="2xl" color="gray.700" fontWeight="bold">
              +
            </Text>
          </Box>

          <MarketCard
            type="no"
            market={MOCK_OPPORTUNITY.buy_no}
            platformColor="#D34A5C"
          />
        </Stack>
          </Box>

          {/* Bottom button */}
          <Box
            w="full"
            p={4}
            bg="gray.900/50"
            borderTop="1px solid"
            borderColor="border.subtle"
          >
            <HStack justify="center" gap={2}>
              <Text fontSize="sm" color="gray.400" fontWeight="600" className="coconat-demi">
                Show Details
              </Text>
            </HStack>
          </Box>
        </Box>
      </Box>

      {/* Locked Overlay - Not blurred, clean and clear */}
      <Box
        position="absolute"
        top="0"
        left="0"
        right="0"
        bottom="0"
        borderRadius="20px"
        display="flex"
        alignItems="center"
        justifyContent="center"
        zIndex={2}
        pointerEvents="auto"
      >
        <VStack gap={4} textAlign="center" p={6}>
          <Box
            bg="gray.800"
            borderRadius="full"
            p={4}
            border="2px solid"
            borderColor="gray.700"
          >
            <Icon color="gray.400" boxSize={8}>
              <Lock size={32} />
            </Icon>
          </Box>

          <VStack gap={2}>
            <Text
              fontSize="lg"
              fontWeight="700"
              color="gray.200"
              className="coconat-demi"
            >
              Want more opportunities with closer resolutions?
            </Text>
            {isFree ? (
              <Text
                fontSize="sm"
                color="gray.500"
                textAlign="center"
                maxW="320px"
                className="coconat-regular-text"
              >
                Upgrade to <Text as="span" fontWeight="600" color="#0d9488">Basic</Text> for <Text as="span" fontWeight="600" color="#0d9488">2 more</Text> or <Text as="span" fontWeight="600" color="#C3A34B">Premium</Text> for <Text as="span" fontWeight="600" color="#C3A34B">unlimited</Text> opportunities
              </Text>
            ) : (
              <Text
                fontSize="sm"
                color="gray.500"
                maxW="300px"
                textAlign="center"
                className="coconat-regular-text"
              >
                Upgrade to <Text as="span" fontWeight="600" color="#C3A34B">{nextTierName}</Text> for <Text as="span" fontWeight="600" color="#C3A34B">unlimited</Text> opportunities
              </Text>
            )}
          </VStack>

          <VStack gap={3} w="100%" mt={8}>
            {isFree ? (
              <>
                <HStack justify="center" fontSize="xs" color="gray.500" flexWrap="wrap" gap={1}>
                  <Text className="coconat-regular-text">
                    Basic: <Text as="span" fontWeight="600" color="#0d9488">
                      {tokensNeeded.toLocaleString()} $WAND
                    </Text>
                  </Text>
                  <Text>•</Text>
                  <Text className="coconat-regular-text">
                    Premium: <Text as="span" fontWeight="600" color="#C3A34B">
                      {tokensNeededForFull?.toLocaleString()} $WAND
                    </Text>
                  </Text>
                </HStack>
              </>
            ) : (
              <HStack justify="center" fontSize="xs" color="gray.500">
                <Text className="coconat-regular-text">
                  Need <Text as="span" fontWeight="600" color="gray.400">
                    {tokensNeeded.toLocaleString()} more $WAND
                  </Text>
                </Text>
              </HStack>
            )}

            <Box w="100%" display="flex" justifyContent="center" mt={2}>
              <Link
                href={PANCAKESWAP_WAND_POOL}
                target="_blank"
                rel="noopener noreferrer"
                _hover={{ textDecoration: "none" }}
              >
                <Box
                  bg="teal.700"
                  color="white"
                  px={6}
                  py={2}
                  borderRadius="full"
                  fontSize="sm"
                  fontWeight="600"
                  _hover={{ bg: "teal.800" }}
                  transition="all 0.2s"
                  className="coconat-demi"
                  textAlign="center"
                >
                  Buy $WAND
                </Box>
              </Link>
            </Box>
          </VStack>
        </VStack>
      </Box>
    </Box>
  );
};
