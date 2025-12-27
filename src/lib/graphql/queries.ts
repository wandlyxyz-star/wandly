import { gql } from "graphql-request";

// Query to fetch user transactions (Deposits, Withdraws, Harvests)
export const GET_USER_TRANSACTIONS = gql`
  query GetUserTransactions($userAddress: String!, $first: Int!, $skip: Int!) {
    transactions(
      where: { user: $userAddress }
      first: $first
      skip: $skip
      orderBy: timestamp
      orderDirection: desc
    ) {
      id
      user {
        id
      }
      type
      amount
      blockNumber
      timestamp
      transactionHash
    }
  }
`;

// Transaction type enum
export enum TransactionType {
  DEPOSIT = "DEPOSIT",
  WITHDRAW = "WITHDRAW",
  HARVEST = "HARVEST",
  COMPOUND = "COMPOUND",
}

// Types for the query response
export interface TransactionEvent {
  id: string;
  user: {
    id: string;
  };
  type: TransactionType;
  amount: string;
  blockNumber: string;
  timestamp: string;
  transactionHash: string;
}

export interface UserTransactionsResponse {
  transactions: TransactionEvent[];
}
