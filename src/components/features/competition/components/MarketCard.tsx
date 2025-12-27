'use client';

import { Box, Flex, Text, Badge, Button, Image } from '@chakra-ui/react';
import { TrendingUp, Clock, DollarSign } from 'lucide-react';
import { Market } from '@/hooks/polkamarkets';
import { useState } from 'react';

interface MarketCardProps {
  market: Market;
  onTrade: (market: Market) => void;
}

export function MarketCard({ market, onTrade }: MarketCardProps) {
  const [mounted, setMounted] = useState(false);

  // Format date from timestamp
  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'TBD';
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Format currency
  const formatCurrency = (value?: number) => {
    if (!value) return '$0';
    return `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  };

  // Get state badge color
  const getStateBadgeColor = (state: string | number | undefined) => {
    const stateStr = state?.toString().toLowerCase() || '';
    switch (stateStr) {
      case 'open':
      case '1':
        return 'teal';
      case 'closed':
      case '2':
        return 'yellow';
      case 'resolved':
      case '3':
        return 'gray';
      default:
        return 'gray';
    }
  };

  // Calculate percentage from price
  const getPricePercentage = (price: number) => {
    return `${(price * 100).toFixed(1)}%`;
  };

  return (
    <Box
      bg="gray.950/30"
      border="1px solid"
      borderColor="gray.950/60"
      borderRadius="16px"
      p={5}
      _hover={{ borderColor: 'teal.500/40', bg: 'gray.950/50' }}
      transition="all 0.2s"
      cursor="pointer"
      onClick={() => onTrade(market)}
    >
      {/* Header */}
      <Flex justify="space-between" align="start" mb={3}>
        <Flex align="start" gap={3} flex={1}>
          {market.imageUrl && (
            <Image
              src={market.imageUrl}
              alt={market.title}
              width="48px"
              height="48px"
              borderRadius="8px"
              objectFit="cover"
            />
          )}
          <Box flex={1}>
            <Text
              fontSize="16px"
              className="coconat-demi"
              color="white"
              mb={2}
              lineHeight="1.3"
            >
              {market.title}
            </Text>
            {market.category && (
              <Badge
                colorPalette="teal"
                variant="subtle"
                size="sm"
                fontSize="10px"
                px={2}
                py={0.5}
              >
                {market.category}
              </Badge>
            )}
          </Box>
        </Flex>
        <Badge
          colorPalette={getStateBadgeColor(market.state)}
          variant="solid"
          size="sm"
          fontSize="10px"
          px={2}
          py={1}
        >
          {market.state?.toString().toUpperCase() || 'UNKNOWN'}
        </Badge>
      </Flex>

      {/* Outcomes */}
      <Box mb={4}>
        <Flex direction="column" gap={2}>
          {market.outcomes.map((outcome, index) => (
            <Flex
              key={`${market.id}-${outcome.id}-${index}`}
              justify="space-between"
              align="center"
              bg="gray.950/40"
              p={3}
              borderRadius="8px"
            >
              <Text color="white" fontSize="14px" className="coconat-demi">
                {outcome.title}
              </Text>
              <Flex align="center" gap={2}>
                <Text color="teal.400" fontSize="14px" className="coconat-demi">
                  {getPricePercentage(outcome.price)}
                </Text>
                <TrendingUp className="w-4 h-4 text-teal-400" />
              </Flex>
            </Flex>
          ))}
        </Flex>
      </Box>

      {/* Stats */}
      <Flex justify="space-between" align="center" mb={4} gap={3}>
        {market.liquidity !== undefined && (
          <Flex align="center" gap={1.5}>
            <DollarSign className="w-4 h-4 text-gray-400" />
            <Box>
              <Text color="gray.500" fontSize="10px">
                Liquidity
              </Text>
              <Text color="white" fontSize="12px" className="coconat-demi">
                {formatCurrency(market.liquidity)}
              </Text>
            </Box>
          </Flex>
        )}
        {market.volume !== undefined && (
          <Flex align="center" gap={1.5}>
            <TrendingUp className="w-4 h-4 text-gray-400" />
            <Box>
              <Text color="gray.500" fontSize="10px">
                Volume
              </Text>
              <Text color="white" fontSize="12px" className="coconat-demi">
                {formatCurrency(market.volume)}
              </Text>
            </Box>
          </Flex>
        )}
        <Flex align="center" gap={1.5}>
          <Clock className="w-4 h-4 text-gray-400" />
          <Box>
            <Text color="gray.500" fontSize="10px">
              Expires
            </Text>
            <Text color="white" fontSize="12px" className="coconat-demi">
              {formatDate(market.expiresAt)}
            </Text>
          </Box>
        </Flex>
      </Flex>

      {/* Trade Button */}
      <Button
        width="full"
        colorPalette="teal"
        variant="solid"
        size="md"
        onClick={(e) => {
          e.stopPropagation();
          onTrade(market);
        }}
        _hover={{ bg: 'teal.600' }}
      >
        <Text className="coconat-demi">Trade</Text>
      </Button>
    </Box>
  );
}
