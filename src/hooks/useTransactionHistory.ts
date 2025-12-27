import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { formatUnits } from "viem";
import { graphqlClient } from "@/lib/graphql/client";
import {
  GET_USER_TRANSACTIONS,
  UserTransactionsResponse,
  TransactionType,
} from "@/lib/graphql/queries";

export interface Transaction {
  type: "Stake" | "Unstake" | "Harvest" | "Compound" | "Stake + Harvest" | "Unstake + Harvest";
  amount: string;
  harvestAmount?: string; // Amount harvested when combined with stake/unstake
  timestamp: Date;
  txHash: string;
  isPending?: boolean; // Mark optimistic transactions
  addedAt?: number; // Timestamp when transaction was added (for auto-confirming)
}

const OPTIMISTIC_TX_STORAGE_KEY = "wandly_optimistic_transactions";

export function useTransactionHistory() {
  const { address, isConnected } = useAccount();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [optimisticTransactions, setOptimisticTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [refetchCounter, setRefetchCounter] = useState(0);

  // Load optimistic transactions from localStorage on mount
  useEffect(() => {
    if (!address || !isConnected) return;

    try {
      const stored = localStorage.getItem(`${OPTIMISTIC_TX_STORAGE_KEY}_${address.toLowerCase()}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        const now = Date.now();

        // Convert timestamp strings back to Date objects and check age
        const txs = parsed.map((tx: Transaction & { timestamp: string }) => {
          const addedAt = tx.addedAt || now;
          const age = now - addedAt;

          // If transaction is older than 10 seconds, mark as confirmed
          const isPending = age < 10000 ? tx.isPending : false;

          return {
            ...tx,
            timestamp: new Date(tx.timestamp),
            isPending,
            addedAt,
          };
        });

        setOptimisticTransactions(txs);
        console.log("Loaded optimistic transactions from localStorage:", txs.length);

        // Update localStorage if any transactions were auto-confirmed
        const hasChanges = txs.some((tx: Transaction, i: number) => tx.isPending !== parsed[i].isPending);
        if (hasChanges) {
          localStorage.setItem(
            `${OPTIMISTIC_TX_STORAGE_KEY}_${address.toLowerCase()}`,
            JSON.stringify(txs)
          );
        }
      }
    } catch (err) {
      console.error("Error loading optimistic transactions from localStorage:", err);
    }
  }, [address, isConnected]);

  const refetch = () => {
    setRefetchCounter(prev => prev + 1);
  };

  const markTransactionAsConfirmed = (txHash: string) => {
    console.log("Marking transaction as confirmed:", txHash);

    setOptimisticTransactions(prev => {
      const updated = prev.map(tx =>
        tx.txHash.toLowerCase() === txHash.toLowerCase()
          ? { ...tx, isPending: false }
          : tx
      );

      // Update localStorage
      if (address) {
        try {
          localStorage.setItem(
            `${OPTIMISTIC_TX_STORAGE_KEY}_${address.toLowerCase()}`,
            JSON.stringify(updated)
          );
        } catch (err) {
          console.error("Error updating localStorage:", err);
        }
      }

      return updated;
    });
  };

  const addOptimisticTransaction = (tx: Transaction) => {
    console.log("Adding optimistic transaction:", tx);
    const now = Date.now();
    const optimisticTx = { ...tx, isPending: true, addedAt: now };

    setOptimisticTransactions(prev => {
      const updated = [optimisticTx, ...prev];

      // Save to localStorage
      if (address) {
        try {
          localStorage.setItem(
            `${OPTIMISTIC_TX_STORAGE_KEY}_${address.toLowerCase()}`,
            JSON.stringify(updated)
          );
        } catch (err) {
          console.error("Error saving optimistic transaction to localStorage:", err);
        }
      }

      return updated;
    });

    // After 5 seconds, mark as confirmed (balance should have updated by then)
    setTimeout(() => {
      markTransactionAsConfirmed(tx.txHash);
    }, 5000);
  };

  useEffect(() => {
    if (!address || !isConnected) {
      setTransactions([]);
      setOptimisticTransactions([]);
      return;
    }

    const fetchTransactions = async () => {
      setIsLoading(true);
      setError(null);

      try {
        console.log("Fetching transactions from The Graph for user:", address.toLowerCase());

        // Query The Graph for user transactions
        const data = await graphqlClient.request<UserTransactionsResponse>(
          GET_USER_TRANSACTIONS,
          {
            userAddress: address.toLowerCase(),
            first: 100, // Fetch up to 100 transactions
            skip: 0,
          }
        );

        console.log("=== Graph response ===");
        console.log("Total transactions fetched:", data.transactions.length);
        console.log("Raw transactions:", data.transactions);
        console.log("Transaction types:", data.transactions.map(tx => `${tx.type} - ${tx.transactionHash.slice(0, 10)}...`));

        // Process transactions and detect compound operations
        const processedTransactions: Transaction[] = [];
        const txHashMap = new Map<string, typeof data.transactions>();

        // Group transactions by txHash
        data.transactions.forEach((tx) => {
          const hash = tx.transactionHash;
          if (!txHashMap.has(hash)) {
            txHashMap.set(hash, []);
          }
          txHashMap.get(hash)!.push(tx);
        });

        // Process each transaction group
        const processedHashes = new Set<string>();

        for (const tx of data.transactions) {
          if (processedHashes.has(tx.transactionHash)) {
            continue; // Already processed as part of compound
          }

          const txGroup = txHashMap.get(tx.transactionHash) || [];

          // Check if this is a compound operation or combined action:
          // Same txHash with HARVEST followed by DEPOSIT or WITHDRAW
          const hasHarvest = txGroup.some(t => t.type === TransactionType.HARVEST);
          const hasDeposit = txGroup.some(t => t.type === TransactionType.DEPOSIT);
          const hasWithdraw = txGroup.some(t => t.type === TransactionType.WITHDRAW);

          if (hasHarvest && hasDeposit && txGroup.length === 2) {
            const harvestTx = txGroup.find(t => t.type === TransactionType.HARVEST);
            const depositTx = txGroup.find(t => t.type === TransactionType.DEPOSIT);

            if (harvestTx && depositTx) {
              // If amounts and timestamps are the same, it's a compound
              if (harvestTx.amount === depositTx.amount && harvestTx.timestamp === depositTx.timestamp) {
                processedTransactions.push({
                  type: "Compound",
                  amount: formatUnits(BigInt(harvestTx.amount), 18),
                  timestamp: new Date(Number(harvestTx.timestamp) * 1000),
                  txHash: tx.transactionHash,
                });
              } else {
                // Different amounts = auto-harvest before stake
                processedTransactions.push({
                  type: "Stake + Harvest",
                  amount: formatUnits(BigInt(depositTx.amount), 18),
                  harvestAmount: formatUnits(BigInt(harvestTx.amount), 18),
                  timestamp: new Date(Number(depositTx.timestamp) * 1000),
                  txHash: tx.transactionHash,
                });
              }
              processedHashes.add(tx.transactionHash);
              continue;
            }
          }

          if (hasHarvest && hasWithdraw && txGroup.length === 2) {
            const harvestTx = txGroup.find(t => t.type === TransactionType.HARVEST);
            const withdrawTx = txGroup.find(t => t.type === TransactionType.WITHDRAW);

            if (harvestTx && withdrawTx) {
              // Auto-harvest before unstake
              processedTransactions.push({
                type: "Unstake + Harvest",
                amount: formatUnits(BigInt(withdrawTx.amount), 18),
                harvestAmount: formatUnits(BigInt(harvestTx.amount), 18),
                timestamp: new Date(Number(withdrawTx.timestamp) * 1000),
                txHash: tx.transactionHash,
              });
              processedHashes.add(tx.transactionHash);
              continue;
            }
          }

          // Not a compound, process normally
          let type: "Stake" | "Unstake" | "Harvest" | "Compound";
          switch (tx.type) {
            case TransactionType.DEPOSIT:
              type = "Stake";
              break;
            case TransactionType.WITHDRAW:
              type = "Unstake";
              break;
            case TransactionType.HARVEST:
              type = "Harvest";
              break;
            case TransactionType.COMPOUND:
              type = "Compound";
              break;
            default:
              type = "Stake"; // fallback
          }

          processedTransactions.push({
            type,
            amount: formatUnits(BigInt(tx.amount), 18),
            timestamp: new Date(Number(tx.timestamp) * 1000),
            txHash: tx.transactionHash,
          });
          processedHashes.add(tx.transactionHash);
        }

        // Sort by timestamp (descending)
        processedTransactions.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

        console.log("=== Processed transactions ===");
        console.log("Total processed:", processedTransactions.length);
        console.log("Processed types:", processedTransactions.map(tx => `${tx.type} - ${tx.txHash.slice(0, 10)}...`));

        setTransactions(processedTransactions);

        // Remove optimistic transactions that have been indexed
        setOptimisticTransactions(prev => {
          const indexedHashes = new Set(processedTransactions.map(tx => tx.txHash.toLowerCase()));
          const remaining = prev.filter(tx => !indexedHashes.has(tx.txHash.toLowerCase()));

          if (remaining.length !== prev.length) {
            console.log(`Removed ${prev.length - remaining.length} optimistic transactions that were indexed`);

            // Update localStorage
            if (address) {
              try {
                if (remaining.length === 0) {
                  localStorage.removeItem(`${OPTIMISTIC_TX_STORAGE_KEY}_${address.toLowerCase()}`);
                } else {
                  localStorage.setItem(
                    `${OPTIMISTIC_TX_STORAGE_KEY}_${address.toLowerCase()}`,
                    JSON.stringify(remaining)
                  );
                }
              } catch (err) {
                console.error("Error updating localStorage:", err);
              }
            }
          }

          return remaining;
        });
      } catch (err) {
        console.error("Error fetching transactions from The Graph:", err);
        console.error("Error details:", JSON.stringify(err, null, 2));
        setError(err instanceof Error ? err : new Error("Unknown error"));
      } finally {
        setIsLoading(false);
      }
    };

    fetchTransactions();

    // Set up polling interval (every 15 seconds)
    const intervalId = setInterval(() => {
      fetchTransactions();
    }, 15000);

    return () => clearInterval(intervalId);
  }, [address, isConnected, refetchCounter]);

  // Merge optimistic and indexed transactions, remove duplicates
  const allTransactions = [...optimisticTransactions, ...transactions]
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  return {
    transactions: allTransactions,
    isLoading,
    error,
    refetch,
    addOptimisticTransaction,
  };
}
