import { useState, useEffect } from "react";
import { Grid, Box, HStack, Text, VStack, Image } from "@chakra-ui/react";
import { BarChart3, Target, TrendingUp } from "lucide-react";
import { formatCompactCurrency } from "@/lib/utils/formatters";
import { apiClient } from "@/lib/api/client";
import type { PlatformData, PlatformsApiResponse } from "../types";

const MAX_RETRIES = 3;

export const SummaryStats = () => {
  const [platformData, setPlatformData] = useState<PlatformData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // Platform-specific colors and logos
  const getPlatformConfig = (platformName: string) => {
    switch (platformName.toLowerCase()) {
      case 'polymarket':
        return {
          color: '#1a56f7', // Blu elettrico ufficiale Polymarket
          logo: '/icons/platforms/polymarket_txt_logo.svg',
          logoAlt: 'Polymarket Logo',
          logoHeight: '24px'
        };
      case 'kalshi':
        return {
          color: '#00D991', // Verde menta ufficiale Kalshi (dal SVG)
          logo: '/icons/platforms/kalshi_txt_logo.svg',
          logoAlt: 'Kalshi Logo',
          logoHeight: '14px' // Leggermente più piccolo
        };
      case 'myriad':
        return {
          color: '#9333EA', // Viola per Myriad
          logo: '/icons/platforms/myriad_txt_logo.svg',
          logoAlt: 'Myriad Logo',
          logoHeight: '18px'
        };
      case 'opinion':
        return {
          color: '#ed6432', // Arancione per Opinion
          logo: '/icons/platforms/opinion_txt_logo.svg',
          logoAlt: 'Opinion Logo',
          logoHeight: '18px'
        };
      default:
        return {
          color: 'gray.500',
          logo: null,
          logoAlt: platformName,
          logoHeight: '20px'
        };
    }
  };

  const fetchPlatformData = async (): Promise<PlatformData> => {
    const platforms = await apiClient.getPlatforms() as PlatformsApiResponse;

    // Calculate totals from platform data
    const totalStats = {
      events_count: platforms.reduce((sum, p) => sum + p.events_count, 0),
      markets_count: platforms.reduce((sum, p) => sum + p.markets_count, 0),
      total_volume_24h: platforms.reduce((sum, p) => sum + p.total_volume_24h, 0),
      total_liquidity: platforms.reduce((sum, p) => sum + p.total_liquidity, 0),
    };

    return { platforms, totalStats };
  };

  const handleRetry = () => {
    if (retryCount < MAX_RETRIES) {
      setRetryCount((prev) => prev + 1);
      setLoading(true);
    }
  };

  useEffect(() => {
    const loadPlatformData = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchPlatformData();
        setPlatformData(data);
        setRetryCount(0);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to fetch platform data";
        setError(errorMessage);

        // Auto-retry with exponential backoff
        if (retryCount < MAX_RETRIES) {
          setTimeout(() => {
            setRetryCount((prev) => prev + 1);
          }, Math.min(1000 * 2 ** retryCount, 10000));
        }
      } finally {
        setLoading(false);
      }
    };

    loadPlatformData();
  }, [retryCount]);


  if (loading && !platformData) {
    // Still loading, return nothing (skeleton handled by parent)
    return null;
  }

  if (error || !platformData) {
    return (
      <Box bg="gray.950" border="2px solid" borderColor="red.200" borderRadius="12px" p={6}>
        <Text color="red.500">Error loading platform data: {error}</Text>
        {retryCount < MAX_RETRIES && (
          <Text fontSize="sm" color="gray.500" mt={2}>
            Retrying... ({retryCount + 1}/{MAX_RETRIES})
          </Text>
        )}
      </Box>
    );
  }

  const { totalStats, platforms } = platformData;

  // Removed unused variables totalStats_array and chartData


  return (
    <Grid
      templateColumns={{ base: "1fr", lg: "repeat(3, 1fr)" }}
      gap={{ base: 4, md: 6 }}
      w="full"
    >
      {/* Open Events */}
      <Box
        bg="gray.950/30"
        borderRadius="20px"
        p={{ base: 4, md: 6 }}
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
        {/* Header with icon and total */}
        <HStack gap={3} mb={8} justify="space-between" align="start">
          <VStack align="start" gap={1} flex={1}>
            <Text
              fontSize={{ base: "xs", md: "sm" }}
              color="gray.600"
              fontWeight="400"
              className="coconat-regular-text"
            >
              Open Events
            </Text>
            <Text fontSize={{ base: "xl", md: "2xl" }} className="coconat-demi">
              {totalStats.events_count.toLocaleString()}
            </Text>
          </VStack>
          <Box color="gray.700">
            <BarChart3 size={18} />
          </Box>
        </HStack>

        {/* Platform breakdown */}
        <VStack gap={4} align="stretch">
          {[...platforms].sort((a, b) => b.events_count - a.events_count).map((platform) => {
            const maxValue = Math.max(...platforms.map((p) => p.events_count));
            const percentage = (platform.events_count / maxValue) * 100;
            const config = getPlatformConfig(platform.platform);

            return (
              <HStack
                key={platform.platform}
                justify="space-between"
                align="center"
              >
                <Box
                  w="100px"
                  display="flex"
                  justifyContent="flex-start"
                  alignItems="center"
                >
                  {config.logo ? (
                    <Image
                      src={config.logo}
                      alt={config.logoAlt}
                      h={config.logoHeight}
                      objectFit="contain"
                    />
                  ) : (
                    <Text
                      fontSize="sm"
                      fontWeight="400"
                      className="coconat-regular-text"
                    >
                      {platform.platform}
                    </Text>
                  )}
                </Box>
                <Box flex={1} mx={3}>
                  <Box
                    h="16px"
                    bg={config.color}
                    borderRadius="8px"
                    w={`${percentage}%`}
                    minW="2px"
                  />
                </Box>
                <Text
                  fontSize="sm"
                  fontWeight="400"
                  minW="50px"
                  textAlign="right"
                  className="coconat-regular-text"
                >
                  {platform.events_count.toLocaleString()}
                </Text>
              </HStack>
            );
          })}
        </VStack>
      </Box>

      {/* Total Markets */}
      <Box
        bg="gray.950/30"
        borderRadius="20px"
        p={{ base: 4, md: 6 }}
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
        {/* Header with icon and total */}
        <HStack gap={3} mb={8} justify="space-between" align="start">
          <VStack align="start" gap={1} flex={1}>
            <Text
              fontSize={{ base: "xs", md: "sm" }}
              color="gray.600"
              fontWeight="400"
              className="coconat-regular-text"
            >
              Total Markets
            </Text>
            <Text fontSize={{ base: "xl", md: "2xl" }} className="coconat-demi">
              {totalStats.markets_count.toLocaleString()}
            </Text>
          </VStack>
          <Box color="gray.700">
            <Target size={18} />
          </Box>
        </HStack>

        {/* Platform breakdown */}
        <VStack gap={4} align="stretch">
          {[...platforms].sort((a, b) => b.markets_count - a.markets_count).map((platform) => {
            const maxValue = Math.max(...platforms.map((p) => p.markets_count));
            const percentage = (platform.markets_count / maxValue) * 100;
            const config = getPlatformConfig(platform.platform);

            return (
              <HStack
                key={platform.platform}
                justify="space-between"
                align="center"
              >
                <Box
                  w="100px"
                  display="flex"
                  justifyContent="flex-start"
                  alignItems="center"
                >
                  {config.logo ? (
                    <Image
                      src={config.logo}
                      alt={config.logoAlt}
                      h={config.logoHeight}
                      objectFit="contain"
                    />
                  ) : (
                    <Text
                      fontSize="sm"
                      fontWeight="400"
                      className="coconat-regular-text"
                    >
                      {platform.platform}
                    </Text>
                  )}
                </Box>
                <Box flex={1} mx={3}>
                  <Box
                    h="16px"
                    bg={config.color}
                    borderRadius="8px"
                    w={`${percentage}%`}
                    minW="2px"
                  />
                </Box>
                <Text
                  fontSize="sm"
                  fontWeight="400"
                  minW="50px"
                  textAlign="right"
                  className="coconat-regular-text"
                >
                  {platform.markets_count.toLocaleString()}
                </Text>
              </HStack>
            );
          })}
        </VStack>
      </Box>

      {/* Total Volume 24h */}
      <Box
        bg="gray.950/30"
        borderRadius="20px"
        p={{ base: 4, md: 6 }}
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
        {/* Header with icon and total */}
        <HStack gap={3} mb={8} justify="space-between" align="start">
          <VStack align="start" gap={1} flex={1}>
            <Text
              fontSize={{ base: "xs", md: "sm" }}
              color="gray.600"
              fontWeight="400"
              className="coconat-regular-text"
            >
              Total Volume 24h
            </Text>
            <Text fontSize={{ base: "xl", md: "2xl" }} className="coconat-demi">
              {formatCompactCurrency(totalStats.total_volume_24h)}
            </Text>
          </VStack>
          <Box color="gray.700">
            <TrendingUp size={18} />
          </Box>
        </HStack>

        {/* Platform breakdown */}
        <VStack gap={4} align="stretch">
          {[...platforms].sort((a, b) => b.total_volume_24h - a.total_volume_24h).map((platform) => {
            const maxValue = Math.max(
              ...platforms.map((p) => p.total_volume_24h)
            );
            const percentage = (platform.total_volume_24h / maxValue) * 100;
            const config = getPlatformConfig(platform.platform);

            return (
              <HStack
                key={platform.platform}
                justify="space-between"
                align="center"
              >
                <Box
                  w="100px"
                  display="flex"
                  justifyContent="flex-start"
                  alignItems="center"
                >
                  {config.logo ? (
                    <Image
                      src={config.logo}
                      alt={config.logoAlt}
                      h={config.logoHeight}
                      objectFit="contain"
                    />
                  ) : (
                    <Text
                      fontSize="sm"
                      fontWeight="400"
                      className="coconat-regular-text"
                    >
                      {platform.platform}
                    </Text>
                  )}
                </Box>
                <Box flex={1} mx={3}>
                  <Box
                    h="16px"
                    bg={config.color}
                    borderRadius="8px"
                    w={`${percentage}%`}
                    minW="2px"
                  />
                </Box>
                <Text
                  fontSize="sm"
                  fontWeight="400"
                  minW="50px"
                  textAlign="right"
                  className="coconat-regular-text"
                >
                  {formatCompactCurrency(platform.total_volume_24h)}
                </Text>
              </HStack>
            );
          })}
        </VStack>
      </Box>
    </Grid>
  );
};
