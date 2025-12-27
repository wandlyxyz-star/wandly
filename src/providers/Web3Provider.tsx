"use client";

import { WagmiProvider, createConfig, http } from "wagmi";
import { bsc, bscTestnet } from "wagmi/chains";
import { injected, walletConnect } from "wagmi/connectors";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

// BSC RPC endpoints (public)
const BSC_RPC_URL = "https://bsc-dataseed1.binance.org";
const BSC_TESTNET_RPC_URL = "https://data-seed-prebsc-1-s1.binance.org:8545";

// WalletConnect Project ID - Get yours at https://cloud.walletconnect.com/
// TODO: Replace with your actual Project ID from WalletConnect Cloud
const WALLETCONNECT_PROJECT_ID = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "YOUR_PROJECT_ID_HERE";

// Type per estendere Window con wallet provider
interface WindowWithProviders {
  ethereum?: unknown;
  phantom?: { ethereum?: unknown };
  trustWallet?: unknown;
  coinbaseWalletExtension?: unknown;
  brave?: { ethereum?: unknown };
  bitkeep?: { ethereum?: unknown };
  okexchain?: unknown;
  ftmwallet?: unknown;
}

// Configurazione wagmi per BSC (Mainnet + Testnet)
const config = createConfig({
  chains: [bsc, bscTestnet],
  connectors: [
    // 1. Injected connector per wallet browser desktop (MetaMask, Rabby, Coinbase Wallet, Fantom, ecc.)
    injected({
      // Disable shimDisconnect to prevent auto-reconnect issues
      shimDisconnect: false,
      // Let wagmi auto-detect the injected wallet provider
    }),
    // 2. WalletConnect v2 per wallet mobile (MetaMask Mobile, Trust Wallet, Rainbow, ecc.)
    walletConnect({
      projectId: WALLETCONNECT_PROJECT_ID,
      metadata: {
        name: 'Wandly - Your Prediction Wand',
        description: 'Prediction markets on BSC',
        url: typeof window !== 'undefined' ? window.location.origin : 'https://wandly.xyz',
        icons: [typeof window !== 'undefined' ? `${window.location.origin}/icons/brand/wandly_logo_beta.svg` : 'https://wandly.xyz/icons/brand/wandly_logo_beta.svg'],
      },
      // Disabilitiamo il QR modal di default - gestiamo noi il deep linking
      // Il modal QR verrà mostrato solo come fallback se il deep link fallisce
      showQrModal: false,
      qrModalOptions: {
        themeMode: 'dark',
        themeVariables: {
          '--wcm-z-index': '9999',
        },
      },
    }),
  ],
  transports: {
    [bsc.id]: http(BSC_RPC_URL),
    [bscTestnet.id]: http(BSC_TESTNET_RPC_URL),
  },
  // Abilita multi-wallet discovery per rilevare Fantom e altri wallet
  multiInjectedProviderDiscovery: true,
});

export function Web3Provider({ children }: { children: React.ReactNode }) {
  // Crea un QueryClient separato per wagmi (raccomandato dalla documentazione)
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes
            refetchOnWindowFocus: false,
            retry: false, // Don't retry failed queries
          },
          mutations: {
            // Don't retry failed mutations (like connect)
            retry: false,
          },
        },
      })
  );

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
