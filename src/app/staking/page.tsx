import { StakingPage } from "@/components/features/staking/pages/StakingPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stake $WAND - Earn Rewards on BSC | Wandly Staking",
  description: "Stake your $WAND tokens on Binance Smart Chain and earn rewards. Season 1 features 28,000 $WAND in rewards, flexible staking with compound and harvest options. Start earning passive income with Wandly staking today.",
  keywords: [
    "WAND staking",
    "stake WAND",
    "BSC staking",
    "Binance Smart Chain staking",
    "crypto staking rewards",
    "DeFi staking",
    "Wandly",
    "passive income crypto",
    "compound staking",
  ],
  openGraph: {
    title: "Stake $WAND - Earn Rewards on BSC | Wandly Staking",
    description: "Stake your $WAND tokens on Binance Smart Chain and earn rewards. Season 1 features 28,000 $WAND in rewards with flexible staking options.",
    images: [
      {
        url: "/meta/opengraph-staking.png",
        width: 1200,
        height: 630,
        alt: "Wandly Staking - Earn rewards by staking $WAND tokens",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stake $WAND - Earn Rewards on BSC",
    description: "Stake your $WAND tokens and earn rewards. Season 1: 28,000 $WAND in rewards. Flexible staking with compound and harvest options.",
    images: ["/meta/opengraph-staking.png"],
  },
};

export default function Page() {
  return <StakingPage />;
}
