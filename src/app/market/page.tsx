"use client";

import dynamic from "next/dynamic";

const MarketPage = dynamic(
  () => import("@/components/features/market/pages/MarketPage").then(mod => ({ default: mod.MarketPage }))
);

export default function Market() {
  return <MarketPage />;
}