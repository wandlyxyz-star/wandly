import { polkamarketsConfig } from './config';
import type { WalletClient } from 'viem';

// Type for ERC20 contract from polkamarkets-js
export interface ERC20ContractType {
  approve: (params: { address: string; amount: string; spenderAddress: string }, options?: { from: string }) => Promise<unknown>;
  isApproved: (params: { address: string; amount: string; spenderAddress: string }) => Promise<boolean>;
  params?: { contractAddress: string };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

// Type for PredictionMarket contract from polkamarkets-js
// Using flexible types to accommodate actual SDK behavior
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type PredictionMarketContractType = any;

// Type for Polkamarkets Application instance from polkamarkets-js
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PolkamarketsApp = any;

/**
 * Initialize Polkamarkets Application
 * This should be called with a wallet provider from wagmi
 */
export async function createPolkamarketsClient(walletClient?: WalletClient) {
  // polkamarkets-js requires a web3 provider (like window.ethereum)
  // Only initialize if we're on client-side and have a wallet connected
  console.log('🔧 [Polkamarkets Init] Starting initialization...', {
    isClient: typeof window !== 'undefined',
    hasWalletClient: !!walletClient,
    hasWindowEthereum: typeof window !== 'undefined' && !!window.ethereum,
  });

  if (typeof window === 'undefined') {
    console.warn('❌ Cannot initialize Polkamarkets on server-side');
    return null;
  }

  // Require wallet connection for Polkamarkets
  if (!walletClient) {
    console.warn('❌ Wallet not connected - Polkamarkets requires a connected wallet');
    return null;
  }

  const ethereum = window.ethereum;
  if (!ethereum) {
    console.error('❌ window.ethereum not found - Polkamarkets requires MetaMask or compatible wallet');
    return null;
  }

  // Check if wallet is on the correct network
  const currentChainId = ethereum.chainId ? parseInt(ethereum.chainId, 16) : 0;
  const expectedChainId = polkamarketsConfig.chainId;

  if (currentChainId !== expectedChainId) {
    const networkName = polkamarketsConfig.chainName;
    const error = `Wrong network! Please switch to ${networkName} (Chain ID: ${expectedChainId}) in your wallet. Currently connected to Chain ID: ${currentChainId}`;
    console.error('❌', error);
    throw new Error(error);
  }

  console.log('🔧 Initializing Polkamarkets with ethereum provider:', {
    hasEthereum: !!ethereum,
    hasWalletClient: !!walletClient,
    chainId: ethereum.chainId,
    network: polkamarketsConfig.chainName,
  });

  try {
    // Dynamically import polkamarkets-js to avoid SSR/bundling issues
    const polkamarketsjs = await import('polkamarkets-js');

    console.log('🔧 Creating Polkamarkets Application instance...');

    // Initialize with window.ethereum for both reading and writing
    const polkamarkets = new polkamarketsjs.Application({
      web3Provider: ethereum, // Use window.ethereum for transaction signing
      web3EventsProvider: ethereum,
    });

    console.log('🔧 Calling polkamarkets.login()...');

    // Login with the connected wallet to set up the account
    // This automatically initializes the web3 instance internally
    await polkamarkets.login();

    console.log('✅ Polkamarkets client initialized and logged in successfully');
    return polkamarkets;
  } catch (error) {
    console.error('❌ Failed to initialize Polkamarkets client:', error);
    return null;
  }
}

/**
 * Get Prediction Market V3 Contract Instance
 */
export function getPredictionMarketContract(polkamarkets: PolkamarketsApp | null): PredictionMarketContractType | null {
  if (!polkamarkets) {
    console.warn('⚠️ Polkamarkets client is not initialized');
    return null;
  }

  console.log('🔧 Getting PredictionMarket contract with config:', {
    predictionMarketAddress: polkamarketsConfig.predictionMarketAddress,
    querierContractAddress: polkamarketsConfig.querierContractAddress,
  });

  try {
    const contract = polkamarkets.getPredictionMarketV3PlusContract({
      contractAddress: polkamarketsConfig.predictionMarketAddress,
      querierContractAddress: polkamarketsConfig.querierContractAddress,
    });
    console.log('✅ PredictionMarket contract created successfully');
    return contract;
  } catch (error) {
    console.error('❌ Failed to get prediction market contract:', error);
    return null;
  }
}

/**
 * Get ERC20 Token Contract Instance (USDT for BNB Chain)
 */
export function getERC20Contract(polkamarkets: PolkamarketsApp | null): ERC20ContractType | null {
  console.log('🔧 [getERC20Contract] Function called with polkamarkets:', !!polkamarkets);

  if (!polkamarkets) {
    console.warn('⚠️ Polkamarkets client is not initialized');
    return null;
  }

  console.log('🔧 [getERC20Contract] Getting ERC20 contract...', {
    tokenAddress: polkamarketsConfig.erc20TokenAddress,
    hasPolkamarkets: !!polkamarkets,
    polkamarketsType: typeof polkamarkets,
    hasGetERC20Contract: typeof polkamarkets.getERC20Contract === 'function',
  });

  try {
    console.log('🔧 [getERC20Contract] Calling polkamarkets.getERC20Contract() with:', {
      contractAddress: polkamarketsConfig.erc20TokenAddress,
    });

    const contract = polkamarkets.getERC20Contract({
      contractAddress: polkamarketsConfig.erc20TokenAddress,
    });

    console.log('✅ [getERC20Contract] Contract created:', {
      hasContract: !!contract,
      contractType: typeof contract,
      contractKeys: contract ? Object.keys(contract).slice(0, 15) : [],
      hasApprove: contract && typeof contract.approve === 'function',
      hasIsApproved: contract && typeof contract.isApproved === 'function',
      contractParams: contract?.params,
    });

    return contract;
  } catch (error) {
    console.error('❌ [getERC20Contract] Failed to get ERC20 contract:', error);
    console.error('❌ [getERC20Contract] Error details:', {
      name: error instanceof Error ? error.name : typeof error,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return null;
  }
}

// Export types
export type PolkamarketsClient = ReturnType<typeof createPolkamarketsClient>;
export type PredictionMarketContract = ReturnType<typeof getPredictionMarketContract>;
export type ERC20Contract = ReturnType<typeof getERC20Contract>;
