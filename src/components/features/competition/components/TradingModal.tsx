'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Flex,
  Text,
  Button,
  Input,
  Tabs,
  Badge,
  Image,
} from '@chakra-ui/react';
import {
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
  DialogCloseTrigger,
  DialogBackdrop,
} from '@/components/ui/dialog';
import { Market } from '@/hooks/polkamarkets';
import {
  useBuyShares,
  useSellShares,
  useApproval,
  usePortfolio,
} from '@/hooks/polkamarkets';
import { TrendingUp, TrendingDown, CheckCircle, AlertCircle } from 'lucide-react';
import { useAccount } from 'wagmi';

interface TradingModalProps {
  market: Market | null;
  isOpen: boolean;
  onClose: () => void;
}

export function TradingModal({ market, isOpen, onClose }: TradingModalProps) {
  const { isConnected } = useAccount();
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [selectedOutcomeId, setSelectedOutcomeId] = useState<number>(0);
  const [amount, setAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [txStatus, setTxStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [txMessage, setTxMessage] = useState('');

  const { buyShares, isBuying, error: buyError } = useBuyShares();
  const { sellShares, isSelling, error: sellError } = useSellShares();
  const { approve, checkApproval, isApproving, error: approvalError } = useApproval();
  const { portfolio } = usePortfolio();

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setAmount('');
      setTxStatus('idle');
      setTxMessage('');
      setSelectedOutcomeId(0);
    }
  }, [isOpen]);

  // Set first outcome as default
  useEffect(() => {
    if (market && market.outcomes.length > 0) {
      setSelectedOutcomeId(market.outcomes[0].id);
    }
  }, [market]);

  if (!market) return null;

  const selectedOutcome = market.outcomes.find((o) => o.id === selectedOutcomeId);
  const userPosition = portfolio?.[market.id];

  const handleTrade = async () => {
    if (!isConnected) {
      setTxStatus('error');
      setTxMessage('Please connect your wallet first');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setTxStatus('error');
      setTxMessage('Please enter a valid amount');
      return;
    }

    setIsProcessing(true);
    setTxStatus('idle');
    setTxMessage('');

    try {
      // For buying, check if approval is needed
      if (tradeType === 'buy') {
        const isApproved = await checkApproval(amount);

        if (!isApproved) {
          setTxMessage('Approving USDT...');
          const approvalSuccess = await approve(amount);
          if (!approvalSuccess) {
            throw new Error(approvalError || 'Approval failed');
          }
        }

        setTxMessage('Buying shares...');
        const buySuccess = await buyShares({
          marketId: market.id,
          outcomeId: selectedOutcomeId,
          value: amount,
        });

        if (buySuccess) {
          setTxStatus('success');
          setTxMessage('Shares purchased successfully!');
          setAmount('');
        } else {
          throw new Error(buyError || 'Buy transaction failed');
        }
      } else {
        // Selling
        setTxMessage('Selling shares...');
        const sellSuccess = await sellShares({
          marketId: market.id,
          outcomeId: selectedOutcomeId,
          value: amount,
        });

        if (sellSuccess) {
          setTxStatus('success');
          setTxMessage('Shares sold successfully!');
          setAmount('');
        } else {
          throw new Error(sellError || 'Sell transaction failed');
        }
      }
    } catch (err) {
      setTxStatus('error');
      setTxMessage(err instanceof Error ? err.message : 'Transaction failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const getPricePercentage = (price: number) => {
    return `${(price * 100).toFixed(1)}%`;
  };

  const userShares = userPosition?.outcomes?.[selectedOutcomeId]?.shares || 0;

  return (
    <DialogRoot open={isOpen} onOpenChange={(e) => !e.open && onClose()}>
      <DialogBackdrop />
      <DialogContent
        maxW="500px"
        bg="gray.950"
        border="1px solid"
        borderColor="gray.800"
      >
        <DialogCloseTrigger />
        <DialogHeader>
          <DialogTitle>
            <Flex align="center" gap={3}>
              {market.imageUrl && (
                <Image
                  src={market.imageUrl}
                  alt={market.title}
                  width="40px"
                  height="40px"
                  borderRadius="8px"
                  objectFit="cover"
                />
              )}
              <Box>
                <Text fontSize="18px" className="coconat-demi" color="white">
                  {market.title}
                </Text>
                <Badge
                  colorPalette="teal"
                  variant="subtle"
                  size="sm"
                  fontSize="10px"
                  mt={1}
                >
                  {market.category || 'Prediction Market'}
                </Badge>
              </Box>
            </Flex>
          </DialogTitle>
        </DialogHeader>

        <DialogBody>
          {/* Buy/Sell Tabs */}
          <Tabs.Root
            value={tradeType}
            onValueChange={(e) => setTradeType(e.value as 'buy' | 'sell')}
            variant="enclosed"
            colorPalette="teal"
            mb={4}
          >
            <Tabs.List bg="gray.950/30" borderRadius="8px" p={1}>
              <Tabs.Trigger value="buy" flex={1}>
                <Flex align="center" gap={2}>
                  <TrendingUp className="w-4 h-4" />
                  <Text>Buy</Text>
                </Flex>
              </Tabs.Trigger>
              <Tabs.Trigger value="sell" flex={1}>
                <Flex align="center" gap={2}>
                  <TrendingDown className="w-4 h-4" />
                  <Text>Sell</Text>
                </Flex>
              </Tabs.Trigger>
            </Tabs.List>
          </Tabs.Root>

          {/* Outcome Selection */}
          <Box mb={4}>
            <Text color="gray.400" fontSize="14px" mb={2}>
              Select Outcome
            </Text>
            <Flex direction="column" gap={2}>
              {market.outcomes.map((outcome, index) => (
                <Box
                  key={`${market.id}-${outcome.id}-${index}`}
                  p={3}
                  borderRadius="8px"
                  border="2px solid"
                  borderColor={
                    selectedOutcomeId === outcome.id ? 'teal.500' : 'gray.800'
                  }
                  bg={
                    selectedOutcomeId === outcome.id
                      ? 'teal.500/10'
                      : 'gray.950/40'
                  }
                  cursor="pointer"
                  onClick={() => setSelectedOutcomeId(outcome.id)}
                  transition="all 0.2s"
                  _hover={{ borderColor: 'teal.500/60' }}
                >
                  <Flex justify="space-between" align="center">
                    <Text color="white" fontSize="14px" className="coconat-demi">
                      {outcome.title}
                    </Text>
                    <Text color="teal.400" fontSize="14px" className="coconat-demi">
                      {getPricePercentage(outcome.price)}
                    </Text>
                  </Flex>
                </Box>
              ))}
            </Flex>
          </Box>

          {/* User Position */}
          {userShares > 0 && (
            <Box
              mb={4}
              p={3}
              bg="blue.500/10"
              borderRadius="8px"
              border="1px solid"
              borderColor="blue.500/30"
            >
              <Text color="gray.400" fontSize="12px" mb={1}>
                Your Position
              </Text>
              <Text color="white" fontSize="14px" className="coconat-demi">
                {userShares.toFixed(2)} shares in {selectedOutcome?.title}
              </Text>
            </Box>
          )}

          {/* Amount Input */}
          <Box mb={4}>
            <Text color="gray.400" fontSize="14px" mb={2}>
              Amount (USDT)
            </Text>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              size="lg"
              bg="gray.950/40"
              border="1px solid"
              borderColor="gray.800"
              color="white"
              _focus={{ borderColor: 'teal.500' }}
            />
          </Box>

          {/* Transaction Status */}
          {txStatus !== 'idle' && (
            <Box
              mb={4}
              p={3}
              bg={txStatus === 'success' ? 'teal.500/10' : 'red.500/10'}
              borderRadius="8px"
              border="1px solid"
              borderColor={
                txStatus === 'success' ? 'teal.500/30' : 'red.500/30'
              }
            >
              <Flex align="center" gap={2}>
                {txStatus === 'success' ? (
                  <CheckCircle className="w-5 h-5 text-teal-400" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-400" />
                )}
                <Text
                  color={txStatus === 'success' ? 'teal.400' : 'red.400'}
                  fontSize="14px"
                >
                  {txMessage}
                </Text>
              </Flex>
            </Box>
          )}

          {/* Processing Message */}
          {isProcessing && txMessage && txStatus === 'idle' && (
            <Box mb={4} p={3} bg="gray.950/40" borderRadius="8px">
              <Text color="gray.400" fontSize="14px">
                {txMessage}
              </Text>
            </Box>
          )}
        </DialogBody>

        <DialogFooter>
          <Flex gap={3} width="full">
            <Button
              variant="outline"
              onClick={onClose}
              flex={1}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              colorPalette={tradeType === 'buy' ? 'teal' : 'red'}
              onClick={handleTrade}
              flex={1}
              loading={isProcessing || isBuying || isSelling || isApproving}
              disabled={!isConnected || isProcessing}
            >
              {tradeType === 'buy' ? 'Buy Shares' : 'Sell Shares'}
            </Button>
          </Flex>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
}
