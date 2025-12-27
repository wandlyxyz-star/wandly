'use client';

import { useState, useEffect } from 'react';
import { Box, Flex, Text, Button, SimpleGrid } from '@chakra-ui/react';
import { RefreshCw, AlertCircle, TrendingUp } from 'lucide-react';
import { useMarkets, Market } from '@/hooks/polkamarkets';
import { MarketCard } from './MarketCard';
import { TradingModal } from './TradingModal';
import { useAccount } from 'wagmi';

export function MarketsList() {
  const { isConnected } = useAccount();
  const { markets, fetchMarkets, isLoading, error } = useMarkets();
  const [selectedMarket, setSelectedMarket] = useState<Market | null>(null);
  const [isTradingModalOpen, setIsTradingModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && isConnected) {
      fetchMarkets();
    }
  }, [mounted, isConnected, fetchMarkets]);

  const handleTradeClick = (market: Market) => {
    setSelectedMarket(market);
    setIsTradingModalOpen(true);
  };

  const handleRefresh = () => {
    fetchMarkets();
  };

  // Filter only open markets
  const openMarkets = markets.filter((m) => {
    const state = m.state?.toString().toLowerCase();
    return state === 'open' || state === '1'; // Some APIs use "1" for open
  });

  return (
    <Box>
      {/* Header */}
      <Flex justify="space-between" align="center" mb={6}>
        <Box>
          <Text fontSize="24px" className="coconat-demi" color="white" mb={1}>
            BNB Prediction Markets
          </Text>
          <Text color="gray.400" fontSize="14px">
            Trade on Myriad Protocol markets directly from Wandly
          </Text>
        </Box>
        <Button
          colorPalette="teal"
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          loading={isLoading}
          disabled={isLoading}
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </Flex>

      {/* Connection Warning */}
      {mounted && !isConnected && (
        <Box
          bg="yellow.400/10"
          border="1px solid"
          borderColor="yellow.400/30"
          borderRadius="12px"
          p={6}
          mb={6}
          textAlign="center"
        >
          <AlertCircle className="w-12 h-12 mx-auto mb-3 text-yellow-400" />
          <Text color="yellow.400" fontSize="16px" className="coconat-demi" mb={2}>
            Wallet Connection Required
          </Text>
          <Text color="gray.400" fontSize="14px" mb={3}>
            Connect your wallet to view and trade on Myriad prediction markets
          </Text>
          <Text color="gray.500" fontSize="12px">
            Make sure you&apos;re connected to BNB Chain (chainId: 56)
          </Text>
        </Box>
      )}

      {/* Error State - Only show if wallet is connected */}
      {error && isConnected && error !== 'Polkamarkets client not initialized' && (
        <Box
          bg="red.500/10"
          border="1px solid"
          borderColor="red.500/30"
          borderRadius="12px"
          p={4}
          mb={6}
        >
          <Flex align="center" gap={3}>
            <AlertCircle className="w-5 h-5 text-red-400" />
            <Box>
              <Text color="red.400" fontSize="14px" className="coconat-demi">
                Error Loading Markets
              </Text>
              <Text color="gray.400" fontSize="13px">
                {error}
              </Text>
            </Box>
          </Flex>
        </Box>
      )}

      {/* Loading State */}
      {isLoading && markets.length === 0 && (
        <Box textAlign="center" py={12}>
          <Text color="gray.400" fontSize="16px">
            Loading markets...
          </Text>
        </Box>
      )}

      {/* Empty State */}
      {!isLoading && markets.length === 0 && !error && mounted && isConnected && (
        <Box
          textAlign="center"
          py={12}
          bg="gray.950/30"
          borderRadius="12px"
          border="1px dashed"
          borderColor="gray.800"
        >
          <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <Text color="gray.400" fontSize="16px" mb={2}>
            No Markets Available
          </Text>
          <Text color="gray.500" fontSize="14px">
            Check back later for new prediction markets
          </Text>
        </Box>
      )}

      {/* Markets Grid */}
      {openMarkets.length > 0 && (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
          {openMarkets.map((market) => (
            <MarketCard
              key={market.id}
              market={market}
              onTrade={handleTradeClick}
            />
          ))}
        </SimpleGrid>
      )}

      {/* Closed Markets Section */}
      {markets.filter((m) => {
        const state = m.state?.toString().toLowerCase();
        return state !== 'open' && state !== '1';
      }).length > 0 && (
        <Box mt={8}>
          <Text fontSize="20px" className="coconat-demi" color="white" mb={4}>
            Closed Markets
          </Text>
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
            {markets
              .filter((m) => {
                const state = m.state?.toString().toLowerCase();
                return state !== 'open' && state !== '1';
              })
              .map((market) => (
                <MarketCard
                  key={market.id}
                  market={market}
                  onTrade={handleTradeClick}
                />
              ))}
          </SimpleGrid>
        </Box>
      )}

      {/* Trading Modal */}
      <TradingModal
        market={selectedMarket}
        isOpen={isTradingModalOpen}
        onClose={() => setIsTradingModalOpen(false)}
      />
    </Box>
  );
}
