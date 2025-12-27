import { useAccount, useReadContract } from "wagmi";
import { formatUnits } from "viem";

// $WAND Token Contract Address on BSC Mainnet (chainId 56)
const WAND_CONTRACT_ADDRESS_MAINNET = "0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9" as const;
// $WAND Token Contract Address on BSC Testnet (chainId 97)
const WAND_CONTRACT_ADDRESS_TESTNET = "0x59634a335bB035d9EB5Ccd51848f4a1a0c653b41" as const;

// Minimum required balance to access arbitrage - FREE tier has no minimum (0 tokens = 1 opportunity)
const MIN_WAND_BALANCE = 0;

// ERC20 ABI - solo balanceOf function
const ERC20_ABI = [
  {
    constant: true,
    inputs: [{ name: "_owner", type: "address" }],
    name: "balanceOf",
    outputs: [{ name: "balance", type: "uint256" }],
    type: "function",
  },
] as const;

export interface UseWandBalanceReturn {
  balance: number;
  balanceRaw: bigint | undefined;
  isHolder: boolean;
  hasSufficientBalance: boolean;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Hook per leggere il balance di $WAND token di un wallet su BSC
 *
 * @returns {UseWandBalanceReturn} Balance info e stato
 *
 * @example
 * const { balance, isHolder, hasSufficientBalance, isLoading } = useWandBalance();
 *
 * if (isLoading) return <div>Loading...</div>;
 * // FREE tier (0 tokens) has access to 1 opportunity
 */
export function useWandBalance(): UseWandBalanceReturn {
  const { address, isConnected, chainId } = useAccount();

  // Select the correct WAND contract address based on the current chain
  const wandContractAddress =
    chainId === 97 ? WAND_CONTRACT_ADDRESS_TESTNET : WAND_CONTRACT_ADDRESS_MAINNET;

  const {
    data: balanceRawData,
    isLoading,
    isError,
    error,
    refetch,
  } = useReadContract({
    address: wandContractAddress,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address && isConnected),
      refetchInterval: 10000, // Refetch ogni 10 secondi (più reattivo)
      staleTime: 5000, // Consider stale dopo 5 secondi
    },
  });

  // Type assertion for the balance raw value
  const balanceRaw = balanceRawData as bigint | undefined;

  // Convert balance from wei (18 decimals) to $WAND
  const balance = balanceRaw ? parseFloat(formatUnits(balanceRaw, 18)) : 0;

  // Check if user is a holder (has any amount of tokens)
  const isHolder = balance > 0;

  // Check if user has sufficient balance to access arbitrage
  const hasSufficientBalance = balance >= MIN_WAND_BALANCE;

  return {
    balance,
    balanceRaw,
    isHolder,
    hasSufficientBalance,
    isLoading,
    isError,
    error: error as Error | null,
    refetch,
  };
}
