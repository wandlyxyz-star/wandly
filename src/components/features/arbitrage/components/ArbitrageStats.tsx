import { Grid, Box, HStack, VStack, Text } from "@chakra-ui/react";
import { BarChart3, Target, TrendingUp, CheckCircle, Loader } from "lucide-react";
import type { ArbitrageStatsProps } from "../types";

export const ArbitrageStats = ({
  marketsScanned,
  totalOpportunities,
  topProfitPercentage,
  processingStatus,
  processingTimeSeconds,
}: ArbitrageStatsProps) => {
  const getStatusConfig = () => {
    switch (processingStatus) {
      case 'completed':
        return { color: 'green.500', icon: CheckCircle, label: 'Completed' };
      case 'running':
        return { color: 'blue.500', icon: Loader, label: 'Running' };
      case 'failed':
        return { color: '#D34A5C', icon: CheckCircle, label: 'Failed' };
      default:
        return { color: 'gray.500', icon: CheckCircle, label: 'Unknown' };
    }
  };

  const statusConfig = getStatusConfig();
  const StatusIcon = statusConfig.icon;

  return (
    <Grid
      templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }}
      gap={{ base: 4, md: 6 }}
      w="full"
    >
      {/* Markets Scanned */}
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
        <HStack gap={3} mb={2} justify="space-between" align="start">
          <VStack align="start" gap={1} flex={1}>
            <Text
              fontSize={{ base: "xs", md: "sm" }}
              color="gray.600"
              fontWeight="400"
              className="coconat-regular-text"
            >
              Markets Scanned
            </Text>
            <Text fontSize={{ base: "xl", md: "2xl" }} className="coconat-demi">
              {marketsScanned.toLocaleString()}
            </Text>
          </VStack>
          <Box color="gray.700">
            <BarChart3 size={18} />
          </Box>
        </HStack>
      </Box>

      {/* Total Opportunities */}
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
        <HStack gap={3} mb={2} justify="space-between" align="start">
          <VStack align="start" gap={1} flex={1}>
            <Text
              fontSize={{ base: "xs", md: "sm" }}
              color="gray.600"
              fontWeight="400"
              className="coconat-regular-text"
            >
              Opportunities
            </Text>
            <Text fontSize={{ base: "xl", md: "2xl" }} className="coconat-demi">
              {totalOpportunities}
            </Text>
          </VStack>
          <Box color="gray.700">
            <Target size={18} />
          </Box>
        </HStack>
      </Box>

      {/* Top Profit % */}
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
        <HStack gap={3} mb={2} justify="space-between" align="start">
          <VStack align="start" gap={1} flex={1}>
            <Text
              fontSize={{ base: "xs", md: "sm" }}
              color="gray.600"
              fontWeight="400"
              className="coconat-regular-text"
            >
              Top Profit %
            </Text>
            <Text fontSize={{ base: "xl", md: "2xl" }} className="coconat-demi" color="teal.500">
              {topProfitPercentage !== null ? `${topProfitPercentage.toFixed(2)}%` : 'N/A'}
            </Text>
          </VStack>
          <Box color="gray.700">
            <TrendingUp size={18} />
          </Box>
        </HStack>
      </Box>
    </Grid>
  );
};
