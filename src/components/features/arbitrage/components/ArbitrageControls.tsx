import { HStack, Text, Box } from "@chakra-ui/react";
import type { ArbitrageControlsProps } from "../types";

export const ArbitrageControls = ({
  limit,
  onLimitChange,
  autoRefresh,
  onAutoRefreshChange,
  onRefresh,
  isRefreshing,
  sortBy,
  onSortChange,
  // Freshness indicator props
  dataAgeMinutes,
  nextRefreshMinutes,
  marketsScanned,
}: ArbitrageControlsProps) => {
  const getStatusColor = () => {
    if (dataAgeMinutes === null || dataAgeMinutes === undefined) return "gray.600";
    if (dataAgeMinutes < 30) return "green.500";
    if (dataAgeMinutes < 60) return "orange.500";
    return "#D34A5C";
  };

  const formatTime = (minutes: number | null | undefined) => {
    if (minutes === null || minutes === undefined) return "N/A";
    if (minutes < 1) return "< 1 min";
    if (minutes === 1) return "1 min";
    return `${Math.floor(minutes)} min`;
  };

  return (
    <HStack
      justify="space-between"
      align="center"
      gap={4}
      flexWrap={{ base: "wrap", lg: "nowrap" }}
    >
      {/* Left side - Freshness Indicator */}
      <HStack gap={3} flexWrap="wrap">
        {/* Status Indicator */}
        <HStack gap={2}>
          <Box
            w="8px"
            h="8px"
            borderRadius="full"
            bg={getStatusColor()}
          />
          <Text
            fontSize="xs"
            color="gray.400"
            className="coconat-regular-text"
          >
            Updated {formatTime(dataAgeMinutes)} ago
          </Text>
        </HStack>
        <Text fontSize="xs" color="gray.700">•</Text>
        <Text
          fontSize="xs"
          color="gray.400"
          className="coconat-regular-text"
        >
          Next refresh: {formatTime(nextRefreshMinutes)}
        </Text>
      </HStack>

      {/* Right side - Controls removed */}
    </HStack>
  );
};
