'use client';

import { useState } from 'react';
import { Button } from '@chakra-ui/react';
import { Trophy } from 'lucide-react';
import { useAccount, useSignMessage } from 'wagmi';
import { useJoinCompetition } from '../hooks';
import { toaster } from '@/components/ui/toaster';

export function JoinCompetitionButton() {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const joinCompetition = useJoinCompetition();
  const [isLoading, setIsLoading] = useState(false);

  const handleJoin = async () => {
    if (!isConnected || !address) {
      toaster.create({
        title: 'Wallet not connected',
        description: 'Please connect your wallet to join the competition',
        type: 'error',
      });
      return;
    }

    setIsLoading(true);

    try {
      // Step 1: Request signature from user
      const message = `I am joining the BNB Prediction Championship\n\nWallet: ${address}\nTimestamp: ${new Date().toISOString()}\n\nBy signing this message, I confirm my participation in the competition.`;

      toaster.create({
        title: 'Signature Required',
        description: 'Please sign the message in your wallet to join the championship',
        type: 'info',
      });

      const signature = await signMessageAsync({ message });

      console.log('✅ User signed message:', { address, signature });

      // Step 2: Register user with signature proof
      await joinCompetition.mutateAsync({
        startingBalance: 1000, // Default starting balance
        signature, // Store signature as proof
        message,
      });

      toaster.create({
        title: 'Welcome to the Championship!',
        description: 'You\'re now competing in the BNB Prediction Championship. Good luck!',
        type: 'success',
      });
    } catch (error) {
      console.error('Failed to join competition:', error);

      // Check if user rejected the signature
      if (error instanceof Error && error.message.includes('User rejected')) {
        toaster.create({
          title: 'Signature Cancelled',
          description: 'You need to sign the message to join the championship',
          type: 'warning',
        });
      } else {
        toaster.create({
          title: 'Failed to join',
          description: error instanceof Error ? error.message : 'Please try again',
          type: 'error',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      size="lg"
      colorPalette="yellow"
      onClick={handleJoin}
      loading={isLoading}
      disabled={!isConnected}
      _hover={{ transform: 'scale(1.05)' }}
      transition="all 0.2s"
    >
      <Trophy className="w-5 h-5 mr-2" />
      Join Championship
    </Button>
  );
}
