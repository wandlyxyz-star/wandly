"use client";

import { Alert } from "@chakra-ui/react";
import { useAccount, useChainId } from "wagmi";

const BSC_MAINNET_CHAIN_ID = 56;

export function NetworkCheck() {
  const { isConnected } = useAccount();
  const chainId = useChainId();

  // Only show warning if connected but on wrong network
  if (!isConnected) {
    return null;
  }

  // Only accept BSC Mainnet
  const isCorrectNetwork = chainId === BSC_MAINNET_CHAIN_ID;

  if (isCorrectNetwork) {
    return null;
  }

  return (
    <Alert.Root status="warning">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>Wrong Network</Alert.Title>
        <Alert.Description>
          Please switch to BSC Mainnet (Chain ID: 56) in your wallet to use staking.
          The staking contracts are deployed on BSC Mainnet.
        </Alert.Description>
      </Alert.Content>
    </Alert.Root>
  );
}
