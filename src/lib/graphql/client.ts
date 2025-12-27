import { GraphQLClient } from "graphql-request";

// The Graph subgraph endpoint for BSC Mainnet
export const SUBGRAPH_URL = "https://api.studio.thegraph.com/query/119791/wand-staking/version/latest";

// Create GraphQL client
export const graphqlClient = new GraphQLClient(SUBGRAPH_URL, {
  headers: {
    "Content-Type": "application/json",
  },
});
