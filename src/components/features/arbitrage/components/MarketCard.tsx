import { Box, VStack, HStack, Text, Image } from "@chakra-ui/react";
import { ExternalLink } from "lucide-react";
import { formatCompactCurrency } from "@/lib/utils/formatters";
import type { MarketCardProps } from "../types";

export const MarketCard = ({ type, market, platformColor }: MarketCardProps) => {
  const getPlatformLogo = (platform: string) => {
    const logos: Record<string, { src: string; height: string }> = {
      'Polymarket': { src: '/icons/platforms/polymarket_txt_logo.svg', height: '18px' },
      'Kalshi': { src: '/icons/platforms/kalshi_txt_logo.svg', height: '14px' },
      'Myriad': { src: '/icons/platforms/myriad_txt_logo.svg', height: '16px' },
      'Opinion': { src: '/icons/platforms/opinion_txt_logo.svg', height: '18px' },
    };
    return logos[platform] || null;
  };

  // Add referral parameter for platform links
  const getMarketUrl = (url: string, platform: string) => {
    if (platform === 'Polymarket' && url) {
      return url.includes('?') ? `${url}&via=wandly` : `${url}?via=wandly`;
    }
    if (platform === 'Opinion' && url) {
      return url.includes('?') ? `${url}&code=1SfARl` : `${url}?code=1SfARl`;
    }
    return url;
  };

  const logo = getPlatformLogo(market.platform);
  const typeLabel = type === 'yes' ? 'BUY YES' : 'BUY NO';
  const typeColor = type === 'yes' ? '#39BE89' : '#D34A5C';
  const marketUrl = getMarketUrl(market.url, market.platform);

  return (
    <Box
      flex={1}
      bg="gray.900/50"
      border="2px solid"
      borderColor={platformColor}
      borderRadius="12px"
      p={4}
      position="relative"
      _hover={{ borderColor: `${platformColor}`, transform: "translateY(-2px)" }}
      transition="all 0.2s"
    >
      {/* Type badge */}
      <Box
        position="absolute"
        top={-2}
        right={-2}
        bg={typeColor}
        color="white"
        px={2}
        py={0.5}
        borderRadius="6px"
        fontSize="xs"
        fontWeight="700"
        fontFamily="'Commissioner', sans-serif"
      >
        {typeLabel}
      </Box>

      <VStack align="stretch" gap={3}>
        {/* Platform logo */}
        <Box>
          {logo ? (
            <Image
              src={logo.src}
              alt={market.platform}
              h={logo.height}
              objectFit="contain"
            />
          ) : (
            <Text fontSize="sm" fontWeight="600" className="coconat-demi">
              {market.platform}
            </Text>
          )}
        </Box>

        {/* Market title */}
        <Text
          fontSize="sm"
          color="gray.300"
          className="coconat-regular-text"
          lineClamp={2}
          lineHeight="1.4"
        >
          {market.market_title}
        </Text>

        {/* Price */}
        <HStack justify="space-between" align="center">
          <Text fontSize="xs" color="gray.600" className="coconat-regular-text">
            Price
          </Text>
          <Text fontSize="lg" className="coconat-demi" color={typeColor}>
            {(market.price * 100).toFixed(1)}%
          </Text>
        </HStack>

        {/* Stats */}
        <VStack align="stretch" gap={1}>
          <HStack justify="space-between">
            <Text fontSize="xs" color="gray.600" className="coconat-regular-text">
              Liquidity
            </Text>
            <Text fontSize="xs" color="gray.400" className="coconat-regular-text">
              {formatCompactCurrency(market.liquidity)}
            </Text>
          </HStack>
          <HStack justify="space-between">
            <Text fontSize="xs" color="gray.600" className="coconat-regular-text">
              Volume 24h
            </Text>
            <Text fontSize="xs" color="gray.400" className="coconat-regular-text">
              {formatCompactCurrency(market.volume_24h)}
            </Text>
          </HStack>
        </VStack>

        {/* Open link */}
        <Box
          as="a"
          // @ts-expect-error - Chakra Box as="a" typing issue
          href={marketUrl}
          target="_blank"
          rel="noopener noreferrer"
          display="flex"
          alignItems="center"
          justifyContent="center"
          gap={2}
          mt={2}
          py={2}
          borderRadius="8px"
          bg={`${platformColor}/10`}
          color={platformColor}
          fontSize="sm"
          fontWeight="400"
          className="coconat-regular-text"
          _hover={{ bg: `${platformColor}/20` }}
          transition="all 0.2s"
          cursor="pointer"
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
        >
          Open Market
          <ExternalLink size={14} />
        </Box>
      </VStack>
    </Box>
  );
};
