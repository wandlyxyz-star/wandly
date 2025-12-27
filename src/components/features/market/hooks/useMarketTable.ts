import { useState, useCallback, useEffect } from "react";
import type { MarketEvent } from "../types";

export const useMarketTable = (
  allEvents: MarketEvent[],
  totalEvents?: number,
  externalCurrentPage?: number,
  externalItemsPerPage?: number
) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  // Use external values if provided, otherwise use internal state
  const activePage = externalCurrentPage ?? currentPage;
  const activeItemsPerPage = externalItemsPerPage ?? itemsPerPage;
  const [mobileItemsToShow, setMobileItemsToShow] = useState(25);
  const [isMobileLoading, setIsMobileLoading] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());


  const handleRowToggle = (marketId: string) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(marketId)) {
        newSet.delete(marketId);
      } else {
        newSet.add(marketId);
      }
      return newSet;
    });
  };

  // Categories and platforms are now managed at the parent level
  // No need to derive them from local data since we use server-side filtering

  // Events are already filtered, sorted, and paginated by the server
  // No client-side slicing needed - show all events from server response
  const sortedMarkets = allEvents;
  const paginatedMarkets = allEvents;

  // Use server's total count for pagination, fallback to loaded count
  const totalCount = totalEvents || sortedMarkets.length;
  const totalPages = Math.ceil(totalCount / activeItemsPerPage);
  const startIndex = (activePage - 1) * activeItemsPerPage;

  // Mobile progressive loading
  const mobileMarkets = sortedMarkets.slice(0, mobileItemsToShow);
  const hasMoreMobileItems = mobileItemsToShow < sortedMarkets.length;


  const loadMoreMobileItems = useCallback(() => {
    if (isMobileLoading) return;

    setIsMobileLoading(true);
    // Simulate loading time for better UX
    setTimeout(() => {
      setMobileItemsToShow(prev => prev + 25);
      setIsMobileLoading(false);
    }, 800);
  }, [isMobileLoading]);

  // Reset mobile items only when the number of events DECREASES (filters/sorting changed)
  // Don't reset when events are added (length increases) or when loading (length = 0)
  useEffect(() => {
    setMobileItemsToShow(prev => {
      // Don't reset during loading state (when length becomes 0)
      if (allEvents.length === 0) {
        return prev;
      }
      // If we have fewer events than before, reset to 25
      // If we have more events, keep the current value or increase it
      if (allEvents.length < prev) {
        return 25;
      }
      return prev;
    });
    setIsMobileLoading(false);
  }, [allEvents.length]);

  // Reset currentPage to 1 when allEvents count changes significantly (filters applied)
  useEffect(() => {
    setCurrentPage(1);
  }, [allEvents.length]);

  return {
    currentPage,
    setCurrentPage,
    itemsPerPage,
    setItemsPerPage,
    sortedMarkets,
    paginatedMarkets,
    totalPages,
    startIndex,
    mobileMarkets,
    hasMoreMobileItems,
    loadMoreMobileItems,
    isMobileLoading,
    expandedRows,
    handleRowToggle,
  };
};
