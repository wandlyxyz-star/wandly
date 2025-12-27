"use client";

import { createContext, useContext, ReactNode, useRef, useCallback } from "react";
import { Transaction } from "@/hooks/useTransactionHistory";

interface TransactionRefetchContextType {
  refetchTransactions: () => void;
  registerRefetch: (refetch: () => void) => void;
  addOptimisticTransaction: (tx: Transaction) => void;
  registerAddOptimistic: (addFn: (tx: Transaction) => void) => void;
}

const TransactionRefetchContext = createContext<TransactionRefetchContextType | null>(null);

export function TransactionRefetchProvider({ children }: { children: ReactNode }) {
  const refetchFnRef = useRef<(() => void) | null>(null);
  const addOptimisticFnRef = useRef<((tx: Transaction) => void) | null>(null);

  const registerRefetch = useCallback((refetch: () => void) => {
    refetchFnRef.current = refetch;
  }, []);

  const registerAddOptimistic = useCallback((addFn: (tx: Transaction) => void) => {
    addOptimisticFnRef.current = addFn;
  }, []);

  const refetchTransactions = useCallback(() => {
    if (refetchFnRef.current) {
      refetchFnRef.current();
    }
  }, []);

  const addOptimisticTransaction = useCallback((tx: Transaction) => {
    if (addOptimisticFnRef.current) {
      addOptimisticFnRef.current(tx);
    }
  }, []);

  return (
    <TransactionRefetchContext.Provider value={{
      refetchTransactions,
      registerRefetch,
      addOptimisticTransaction,
      registerAddOptimistic
    }}>
      {children}
    </TransactionRefetchContext.Provider>
  );
}

export function useTransactionRefetch() {
  const context = useContext(TransactionRefetchContext);
  if (!context) {
    // Return no-op functions if context is not available (outside provider)
    return {
      refetchTransactions: () => {},
      registerRefetch: () => {},
      addOptimisticTransaction: () => {},
      registerAddOptimistic: () => {},
    };
  }
  return context;
}
