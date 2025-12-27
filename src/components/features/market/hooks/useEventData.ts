import { useState, useEffect, useCallback } from "react";
import { API_CONFIG } from "@/lib/api/config";
import { apiClient } from "@/lib/api/client";
import type { MarketEvent, Market, SummaryStats, StatsApiResponse, EventMarketsApiResponse } from "../types";

export const useEventData = () => {
  const [allEvents, setAllEvents] = useState<MarketEvent[]>([]);
  const [expandedEvents, setExpandedEvents] = useState<Set<string>>(new Set());
  const [eventMarkets, setEventMarkets] = useState<Record<string, Market[]>>({});
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [totalEvents, setTotalEvents] = useState(0);
  const [summaryStats, setSummaryStats] = useState<SummaryStats>({
    openEvents: 0,
    totalVolume24h: 0,
    totalMarkets: 0
  });

  const fetchStats = useCallback(async (): Promise<SummaryStats> => {
    try {
      const data = await apiClient.getStats() as StatsApiResponse;

      return {
        openEvents: data.total_events || data.open_events_count || 0,
        totalVolume24h: data.total_volume_24h || 0,
        totalMarkets: data.total_markets || 0,
      };
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      return {
        openEvents: 0,
        totalVolume24h: 0,
        totalMarkets: 0,
      };
    }
  }, []);

  const fetchEventMarkets = useCallback(async (eventId: string): Promise<Market[]> => {
    try {
      const data = await apiClient.getEventMarkets(eventId) as EventMarketsApiResponse;
      return data.markets || [];
    } catch (error) {
      console.error(`Failed to fetch markets for event ${eventId}:`, error);
      return [];
    }
  }, []);

  const handleRetry = useCallback(() => {
    if (retryCount < API_CONFIG.LIMITS.MAX_RETRIES) {
      setRetryCount((prev) => prev + 1);
      setLoading(true);
    }
  }, [retryCount]);

  const loadMoreData = useCallback(async () => {
    if (allEvents.length >= API_CONFIG.LIMITS.MAX_EVENTS) return;

    try {
      const offset = allEvents.length;
      const data = await apiClient.getEvents({
        limit: API_CONFIG.LIMITS.PAGINATION_SIZE,
        offset
      });

      if (data.events && data.events.length > 0) {
        setAllEvents(prev => [...prev, ...(data.events || [])]);
      }
    } catch {
      // Silent error handling
    }
  }, [allEvents.length]);

  const toggleEventExpansion = useCallback(async (eventId: string) => {
    const newExpanded = new Set(expandedEvents);

    if (expandedEvents.has(eventId)) {
      newExpanded.delete(eventId);
    } else {
      newExpanded.add(eventId);

      // Load markets for this event if not already loaded
      if (!eventMarkets[eventId]) {
        const markets = await fetchEventMarkets(eventId);
        setEventMarkets(prev => ({ ...prev, [eventId]: markets }));
      }
    }

    setExpandedEvents(newExpanded);
  }, [expandedEvents, eventMarkets, fetchEventMarkets]);

  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch events from local API proxy
        const data = await apiClient.getEvents({
          limit: API_CONFIG.LIMITS.DEFAULT_LIMIT,
          offset: 0
        });

        setTotalEvents(data.total || 0);

        // Fetch summary statistics from API
        const stats = await fetchStats();

        // Update state
        setSummaryStats(stats);
        setAllEvents(data.events || []);
        setRetryCount(0);
        setInitialLoad(false);

      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to fetch event data";
        setError(errorMessage);

        if (retryCount < API_CONFIG.LIMITS.MAX_RETRIES) {
          setTimeout(() => {
            setRetryCount((prev) => prev + 1);
          }, 1000);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [fetchStats, retryCount]);

  return {
    summaryStats,
    allEvents,
    expandedEvents,
    eventMarkets,
    loading,
    initialLoad,
    error,
    retryCount,
    totalEvents,
    handleRetry,
    loadMoreData,
    toggleEventExpansion,
  };
};