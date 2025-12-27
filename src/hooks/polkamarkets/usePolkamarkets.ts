import { useMemo, useEffect, useState } from 'react';
import { useWalletClient } from 'wagmi';
import {
  createPolkamarketsClient,
  getPredictionMarketContract,
  getERC20Contract,
} from '@/lib/polkamarkets';

/**
 * Main hook to interact with Polkamarkets SDK
 * Integrates with wagmi wallet connection
 */
export function usePolkamarkets() {
  const { data: walletClient } = useWalletClient();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [polkamarkets, setPolkamarkets] = useState<Awaited<ReturnType<typeof createPolkamarketsClient>> | null>(null);

  useEffect(() => {
    console.log('🔧 [usePolkamarkets] Creating polkamarkets client...', {
      mounted,
      hasWalletClient: !!walletClient,
    });

    // Only create client on client-side after mount
    if (!mounted) {
      console.log('⏳ [usePolkamarkets] Not mounted yet, skipping initialization');
      return;
    }

    if (!walletClient) {
      console.warn('⚠️ [usePolkamarkets] No wallet client, skipping initialization');
      setPolkamarkets(null);
      return;
    }

    // Initialize polkamarkets client asynchronously
    let cancelled = false;
    (async () => {
      const client = await createPolkamarketsClient(walletClient);
      if (!cancelled) {
        console.log('✅ [usePolkamarkets] Client created:', !!client);
        setPolkamarkets(client);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [walletClient, mounted]);

  const predictionMarket = useMemo(() => {
    if (!polkamarkets) return null;
    return getPredictionMarketContract(polkamarkets);
  }, [polkamarkets]);

  const erc20 = useMemo(() => {
    if (!polkamarkets) return null;
    return getERC20Contract(polkamarkets);
  }, [polkamarkets]);

  return {
    polkamarkets,
    predictionMarket,
    erc20,
    isConnected: !!walletClient,
    mounted,
  };
}
