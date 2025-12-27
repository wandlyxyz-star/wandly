"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  TrendingUp,
  Calendar,
  BookOpen,
  Zap,
  Coins,
} from "lucide-react";
import { NavigationItem } from "@/types/navigation";

export const useNavigation = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [activeItem, setActiveItem] = useState("market");

  // Set active item based on current pathname
  useEffect(() => {
    if (pathname.startsWith("/calendar")) {
      setActiveItem("calendar");
    } else if (pathname.startsWith("/market")) {
      setActiveItem("market");
    } else if (pathname.startsWith("/arbitrage")) {
      setActiveItem("arbitrage");
    } else if (pathname.startsWith("/staking")) {
      setActiveItem("staking");
    } else if (pathname.startsWith("/docs")) {
      setActiveItem("docs");
    } else if (pathname.startsWith("/zephyrd")) {
      setActiveItem("dashboard");
    } else if (pathname.startsWith("/nexuscs")) {
      setActiveItem("analytics");
    } else if (pathname.startsWith("/luminang")) {
      setActiveItem("trading");
    } else if (pathname.startsWith("/vortexlio")) {
      setActiveItem("portfolio");
    }
  }, [pathname]);

  const mainItems: NavigationItem[] = [
    {
      id: "market",
      icon: TrendingUp,
      label: "Markets",
      href: "/market",
      active: activeItem === "market",
    },
    {
      id: "calendar",
      icon: Calendar,
      label: "Calendar",
      href: "/calendar",
      active: activeItem === "calendar",
    },
    {
      id: "arbitrage",
      icon: Zap,
      label: "Arbitrage",
      href: "/arbitrage",
      active: activeItem === "arbitrage",
    },
    {
      id: "staking",
      icon: Coins,
      label: "Staking",
      href: "/staking",
      active: activeItem === "staking",
    },
    {
      id: "dashboard",
      icon: Home,
      label: "Zephyrd",
      href: "/zephyrd",
      comingSoon: true,
    },
  ];

  const bottomItems: NavigationItem[] = [
    {
      id: "docs",
      icon: BookOpen,
      label: "Docs",
      href: "/docs/tokenomics/introducing-wand",
      active: activeItem === "docs",
    },
  ];

  const setActive = (itemId: string) => {
    setActiveItem(itemId);
    // Navigate to the corresponding route only if not already there
    const allItems = [...mainItems, ...bottomItems];
    const item = allItems.find((item) => item.id === itemId);

    // Special handling for docs - don't navigate if already in docs section
    if (itemId === "docs" && pathname.startsWith("/docs")) {
      return;
    }

    // Special handling for staking - don't navigate if already in staking section
    if (itemId === "staking" && pathname.startsWith("/staking")) {
      return;
    }

    if (item && item.href && !item.comingSoon && pathname !== item.href) {
      router.push(item.href);
    }
  };

  return {
    mainItems,
    bottomItems,
    activeItem,
    setActive,
  };
};
