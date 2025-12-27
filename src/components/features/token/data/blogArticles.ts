/**
 * Token Blog Articles Data
 */

import { BlogArticle, BlogNavSection } from "../types";

export const blogArticles: BlogArticle[] = [
  {
    id: "welcome",
    slug: "introducing-wand",
    title: "$WAND Token",
    description: "Introducing $WAND",
    category: "tokenomics",
    publishedAt: "2025-10-29",
    readTime: 3,
    content: `
  *$WAND* is the lifeblood of the *Wandly ecosystem* — the all-in-one aggregator designed for prediction market traders. Inspired by *Bitcoin*, the total supply of $WAND is capped forever at *21,000,000 tokens*.

<!-- TABLE -->

$WAND is more than just a token — it's *your key to unlock the entire Wandly product suite*, including premium tools, exclusive analytics, and automated trading features.
`
  },
  {
    id: "distribution",
    slug: "token-distribution",
    title: "Token Distribution",
    description: "Complete allocation and vesting breakdown",
    category: "tokenomics",
    publishedAt: "2025-10-29",
    readTime: 2,
    content: `
<!-- TABLE -->

***Total Supply:*** **21,000,000 $WAND**
`
  },
  {
    id: "tax-mechanism",
    slug: "tax-mechanism",
    title: "Tax Mechanism",
    description: "Understanding the 5% tax distribution",
    category: "tokenomics",
    publishedAt: "2025-10-29",
    readTime: 3,
    content: `
To ensure a sustainable ecosystem and support the long-term growth of the Wandly project, each *buy and sell transaction of $WAND* is subject to a *5% tax*. This tax is designed to reinforce liquidity, fund strategic initiatives, and ensure continuous development of the Wandly ecosystem.

**Tax Distribution**

<!-- TAX_TABLE -->

The 5% tax collected on each buy/sell transaction is distributed as follows:

**1. Liquidity Pool Reinforcement (40%)**

*40% of the tax* is automatically used to add liquidity to the *WAND-WBNB pool*. This mechanism helps *strengthen and deepen liquidity*, ensuring price stability and smoother trading experiences as trading volume grows. By continuously supporting the liquidity pool, Wandly minimizes volatility and enhances market confidence over time.

**2. Treasury Wallet (40%)**

*40% of the tax* is directed to the *Wandly Treasury Wallet*, funding *key initiatives* that contribute to the project's sustainability and community value creation.

The Treasury may be used for:
- *Buyback and Burn* operations to reduce supply and enhance token value
- *Distribution of real yield (WBNB)* to WAND stakers
- *Community-driven initiatives* such as Prediction Markets, ecosystem incentives, and future developments

**3. Team Wallet (20%)**

*20% of the tax* is allocated to the *Team Wallet*. These funds are dedicated to *project development, technical upgrades, and ecosystem expansion*.
`
  },
  {
    id: "utility",
    slug: "utility-value",
    title: "Utility & Value",
    description: "What $WAND holders gain",
    category: "tokenomics",
    publishedAt: "2025-10-29",
    readTime: 2,
    content: `
Holding $WAND isn't just about speculation — it's about participation.

$WAND holders gain:
- Access to premium features and advanced analytics
- Exclusive community tools and early access to new products
- Potential rewards from Wandly's future revenue streams and growth initiatives

As Wandly continues to evolve, $WAND will remain at the center of our ecosystem, powering every feature, reward, and interaction.
`
  },
  {
    id: "roadmap",
    slug: "product-vision-roadmap",
    title: "Product Vision & Roadmap",
    description: "Building the ultimate prediction markets aggregator",
    category: "roadmap",
    publishedAt: "2025-11-07",
    readTime: 2,
    content: `
Wandly is building the *ultimate aggregator for prediction markets*, bringing together live data from *most famous prediction markets platforms* into a single seamless dashboard.

Our mission is simple: make prediction market trading *faster, smarter, and more profitable.*
`
  },
  {
    id: "ecosystem",
    slug: "ecosystem-growth",
    title: "Ecosystem Growth",
    description: "Partnerships and expansion",
    category: "ecosystem",
    publishedAt: "2025-10-29",
    readTime: 1,
    content: `
We are proud partners of Polymarket, with integration and referral systems currently being finalized. As we move into the bootstrapping phase, Wandly will expand its ecosystem partnerships, strengthen liquidity, and pursue key recognitions to accelerate adoption.
`
  },
  {
    id: "arbitrage-guide",
    slug: "arbitrage",
    title: "Arbitrage Scanner",
    description: "AI-powered cross-platform arbitrage detection",
    category: "products",
    publishedAt: "2025-11-06",
    readTime: 4,
    content: `
**What is Arbitrage?**

Arbitrage is a trading strategy that takes advantage of *price differences* between different platforms for the same event. When the same prediction market exists on multiple platforms (like *Polymarket*, *Kalshi*, and *Myriad*), prices can vary due to different liquidity, user bases, and market dynamics.

The *Wandly Arbitrage Scanner* uses AI-powered algorithms to continuously scan thousands of markets across multiple platforms, identifying opportunities where you can *guarantee a profit* regardless of the outcome.


**How Does It Work?**

Our AI scans prediction markets 24/7 looking for price inefficiencies. Here's a simple example:

***Event:*** "Will Bitcoin reach $100k by end of year?"

- Platform A sells "YES" at 60¢
- Platform B sells "NO" at 30¢

By buying both positions, you spend 90¢ total. When the event resolves, one position pays out $1. Your *guaranteed profit: 10¢* (11% return).

The Wandly scanner identifies these opportunities automatically, calculates the profit percentage, and shows you exactly which positions to buy on which platforms.


**Access Tiers**

Wandly offers tiered access to arbitrage opportunities based on your *$WAND token holdings*:

<!-- ARBITRAGE_TIERS_TABLE -->


**How to Get Started**

Start [exploring arbitrage](/arbitrage) opportunities today and turn market inefficiencies into guaranteed profits.
`
  },
  {
    id: "staking-guide",
    slug: "staking",
    title: "Staking",
    description: "Stake $WAND and earn rewards",
    category: "products",
    publishedAt: "2025-11-12",
    readTime: 2,
    content: `
**What is Staking?**

Staking allows you to lock your $WAND tokens in a smart contract and earn *$WAND rewards* over time. The staking system is built on *Binance Smart Chain (BSC)* with rewards distributed from a dedicated pool.

<!-- SEASON_OVERVIEW_CARD -->


**How It Works**

<!-- STAKING_CARDS -->


**Getting Started**

Ready to stake? Visit the [staking page](/staking), connect your wallet, and start earning rewards today.

<!-- BUY_WAND_BUTTON -->
`
  }
];

export const blogNavSections: BlogNavSection[] = [
  {
    id: "products",
    title: "Products",
    articles: blogArticles.filter(a => a.category === "products")
  },
  {
    id: "tokenomics",
    title: "Tokenomics",
    articles: blogArticles.filter(a => a.category === "tokenomics")
  },
  {
    id: "roadmap",
    title: "Roadmap",
    articles: blogArticles.filter(a => a.category === "roadmap")
  },
  {
    id: "ecosystem",
    title: "Ecosystem",
    articles: blogArticles.filter(a => a.category === "ecosystem")
  }
];
