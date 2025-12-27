"use client";

import { Box, VStack, HStack, Text, Spinner, Table, Link, Icon, ScrollArea } from "@chakra-ui/react";
import { useAccount } from "wagmi";
import { useTransactionHistory } from "@/hooks/useTransactionHistory";
import { useEffect, useMemo } from "react";
import { useTransactionRefetch } from "@/contexts/TransactionRefetchContext";
import { LuInfo } from "react-icons/lu";

export function TransactionHistory() {
  const { isConnected } = useAccount();
  const { transactions, isLoading, error, refetch, addOptimisticTransaction } = useTransactionHistory();
  const { registerRefetch, registerAddOptimistic } = useTransactionRefetch();

  // Register refetch function with context on mount
  useEffect(() => {
    registerRefetch(refetch);
  }, [refetch, registerRefetch]);

  // Register addOptimistic function with context on mount
  useEffect(() => {
    registerAddOptimistic(addOptimisticTransaction);
  }, [addOptimisticTransaction, registerAddOptimistic]);

  // Check if there are any pending transactions
  const hasPendingTransactions = useMemo(() => {
    return transactions.some(tx => tx.isPending);
  }, [transactions]);

  // Log when transactions change
  useEffect(() => {
    console.log("=== TransactionHistory Component ===");
    console.log("Transactions to render:", transactions.length);
    console.log("Transaction details:", transactions.map(tx => `${tx.type} - ${tx.amount} WAND - ${tx.txHash.slice(0, 10)}...`));
  }, [transactions]);

  if (!isConnected) {
    return (
      <Box
        bg="gray.950/30"
        border="1px solid"
        borderColor="gray.950/60"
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
        <VStack align="stretch" gap={4}>
          <Text fontSize="24px" color="gray.300" className="coconat-demi">
            Transaction History
          </Text>
          <Box textAlign="center" py={8}>
            <Text color="gray.600" fontSize="14px" className="coconat-regular-text">
              Connect your wallet to view transaction history
            </Text>
          </Box>
        </VStack>
      </Box>
    );
  }

  return (
    <Box
      bg="gray.950/30"
      border="1px solid"
      borderColor="gray.950/60"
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
      <VStack align="stretch" gap={4}>
        <HStack justify="space-between" align="center">
          <Text fontSize="24px" color="gray.300" className="coconat-demi">
            Transaction History
          </Text>
          {isLoading && <Spinner size="sm" color="teal.500" />}
        </HStack>

        {error && (
          <Box
            bg="rgba(211, 74, 92, 0.1)"
            border="1px solid"
            borderColor="rgba(211, 74, 92, 0.3)"
            borderRadius="12px"
            p={4}
          >
            <Text
              color="#D34A5C"
              fontSize="14px"
              className="coconat-regular-text"
            >
              Error loading transactions. Please try again later.
            </Text>
          </Box>
        )}

        {transactions.length === 0 && !isLoading && !error ? (
          <Box textAlign="center" py={8}>
            <Text
              color="gray.600"
              fontSize="14px"
              className="coconat-regular-text"
            >
              No transactions yet. Start staking to see your history here.
            </Text>
          </Box>
        ) : (
          <>
            {hasPendingTransactions && (
              <HStack
                bg="rgba(59, 130, 246, 0.1)"
                border="1px solid"
                borderColor="rgba(59, 130, 246, 0.2)"
                borderRadius="8px"
                px={3}
                py={2.5}
                gap={2}
                align="start"
              >
                <Icon color="rgba(96, 165, 250, 0.9)" mt={0.5}>
                  <LuInfo />
                </Icon>
                <Text
                  color="rgba(96, 165, 250, 0.9)"
                  fontSize="12px"
                  className="coconat-regular-text"
                >
                  Your balance updates immediately after a transaction, but it may take 10-30 seconds for the transaction to appear in this table as &quot;Confirmed&quot;.
                </Text>
              </HStack>
            )}
            <Box position="relative" borderTopRadius="12px" overflow="hidden">
              <Table.Root size="sm">
                <Table.Header>
                  <Table.Row bg="gray.950/50">
                    <Table.ColumnHeader
                      color="gray.400"
                      px={4}
                      py={3}
                    >
                      Type
                    </Table.ColumnHeader>
                    <Table.ColumnHeader color="gray.400" px={4} py={3}>
                      Status
                    </Table.ColumnHeader>
                    <Table.ColumnHeader color="gray.400" textAlign="right" px={4} py={3}>
                      Amount
                    </Table.ColumnHeader>
                    <Table.ColumnHeader color="gray.400" px={4} py={3}>
                      Date
                    </Table.ColumnHeader>
                    <Table.ColumnHeader
                      color="gray.400"
                      px={4}
                      py={3}
                    >
                      Transaction
                    </Table.ColumnHeader>
                  </Table.Row>
                </Table.Header>
              </Table.Root>

              <ScrollArea.Root maxHeight="500px">
                <ScrollArea.Viewport>
                  <ScrollArea.Content>
                    <Table.Root size="sm" variant="outline">
                      <Table.Body>
                {transactions.map((tx, index) => {
                  console.log(`Rendering row ${index}:`, tx.type, tx.amount, tx.txHash.slice(0, 10));
                  return (
                  <Table.Row key={`${tx.txHash}-${index}`}>
                    <Table.Cell px={4} py={3}>
                      <Box
                        as="span"
                        px={2}
                        py={1}
                        borderRadius="md"
                        fontSize="xs"
                        fontWeight="bold"
                        bg={
                          tx.type === "Stake"
                            ? "rgba(13, 148, 136, 0.2)"
                            : tx.type === "Harvest"
                            ? "rgba(195, 163, 75, 0.2)"
                            : tx.type === "Compound"
                            ? "rgba(59, 130, 246, 0.2)"
                            : tx.type === "Stake + Harvest"
                            ? "rgba(139, 92, 246, 0.2)"
                            : tx.type === "Unstake + Harvest"
                            ? "rgba(249, 115, 22, 0.2)"
                            : "rgba(211, 74, 92, 0.2)"
                        }
                        color={
                          tx.type === "Stake"
                            ? "#0d9488"
                            : tx.type === "Harvest"
                            ? "#C3A34B"
                            : tx.type === "Compound"
                            ? "#3b82f6"
                            : tx.type === "Stake + Harvest"
                            ? "#8b5cf6"
                            : tx.type === "Unstake + Harvest"
                            ? "#f97316"
                            : "#D34A5C"
                        }
                      >
                        {tx.type}
                      </Box>
                    </Table.Cell>
                    <Table.Cell px={4} py={3}>
                      <Text
                        fontSize="sm"
                        color={tx.isPending ? "#fbbf24" : "#0d9488"}
                        className="coconat-regular-text"
                      >
                        {tx.isPending ? "Pending" : "Confirmed"}
                      </Text>
                    </Table.Cell>
                    <Table.Cell textAlign="right" fontWeight="medium" px={4} py={3} color="gray.400">
                      {tx.type === "Stake + Harvest" || tx.type === "Unstake + Harvest" ? (
                        <VStack align="end" gap={0.5}>
                          <Text fontSize="sm">
                            {parseFloat(tx.amount).toLocaleString(undefined, {
                              maximumFractionDigits: 2,
                            })}{" "}
                            $WAND
                          </Text>
                          <Text fontSize="xs" color="gray.500">
                            + {parseFloat(tx.harvestAmount || "0").toLocaleString(undefined, {
                              maximumFractionDigits: 2,
                            })}{" "}
                            harvested
                          </Text>
                        </VStack>
                      ) : (
                        <>
                          {parseFloat(tx.amount).toLocaleString(undefined, {
                            maximumFractionDigits: 2,
                          })}{" "}
                          $WAND
                        </>
                      )}
                    </Table.Cell>
                    <Table.Cell fontSize="sm" color="fg.muted" px={4} py={3}>
                      {tx.timestamp.toLocaleDateString()}{" "}
                      {tx.timestamp.toLocaleTimeString()}
                    </Table.Cell>
                    <Table.Cell px={4} py={3}>
                      <Link
                        href={`https://bscscan.com/tx/${tx.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        color="teal.400"
                        fontSize="sm"
                        _hover={{ textDecoration: "underline" }}
                      >
                        {tx.txHash.slice(0, 6)}...{tx.txHash.slice(-4)}
                      </Link>
                    </Table.Cell>
                  </Table.Row>
                  );
                })}
                      </Table.Body>
                    </Table.Root>
                  </ScrollArea.Content>
                </ScrollArea.Viewport>
                <ScrollArea.Scrollbar orientation="vertical">
                  <ScrollArea.Thumb />
                </ScrollArea.Scrollbar>
              </ScrollArea.Root>
            </Box>
          </>
        )}
      </VStack>
    </Box>
  );
}
