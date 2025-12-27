import { useState, useEffect, useCallback } from "react";
import { API_CONFIG } from "@/lib/api/config";
import { apiClient } from "@/lib/api/client";
import type { MarketEvent, Market, SummaryStats, StatsApiResponse, EventMarketsApiResponse } from "../types";

interface UseMarketDataParams {
  searchTerm?: string;
  selectedCategories?: string[];
  selectedPlatforms?: string[];
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export const useMarketData = (params: UseMarketDataParams = {}) => {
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
      // Don't clear error immediately - let it show in modal with loading state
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
        setAllEvents(prev => [...(prev || []), ...(data.events || [])]);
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
        let allEventsData: MarketEvent[] = [];
        let totalEventsCount = 0;

        // Handle multiple categories or platforms by making separate API calls and combining results
        const hasMultipleCategories = params.selectedCategories && params.selectedCategories.length > 1;
        const hasMultiplePlatforms = params.selectedPlatforms && params.selectedPlatforms.length > 1;

        if (hasMultipleCategories || hasMultiplePlatforms) {
          console.log('Frontend: Multiple filters selected, making separate API calls');

          let apiCallPromises: Promise<import('../types').ApiResponse>[] = [];

          if (hasMultipleCategories && hasMultiplePlatforms) {
            // Both multiple categories and platforms - create cartesian product
            apiCallPromises = params.selectedCategories!.flatMap(category =>
              params.selectedPlatforms!.map(platform => {
                const eventsParams = {
                  limit: params.limit || API_CONFIG.LIMITS.DEFAULT_LIMIT,
                  offset: params.offset || 0,
                  search: params.searchTerm,
                  category: category,
                  platform: platform,
                  sort_by: params.sortColumn,
                  sort_order: params.sortDirection || 'desc',
                };

                // Remove undefined values
                Object.keys(eventsParams).forEach(key => {
                  if (eventsParams[key as keyof typeof eventsParams] === undefined) {
                    delete eventsParams[key as keyof typeof eventsParams];
                  }
                });

                console.log(`Frontend: API request for category ${category} + platform ${platform}:`, eventsParams);
                return apiClient.getEvents(eventsParams);
              })
            );
          } else if (hasMultipleCategories) {
            // Multiple categories, single or no platform
            apiCallPromises = params.selectedCategories!.map(async (category) => {
              const eventsParams = {
                limit: params.limit || API_CONFIG.LIMITS.DEFAULT_LIMIT,
                offset: params.offset || 0,
                search: params.searchTerm,
                category: category,
                platform: params.selectedPlatforms && params.selectedPlatforms.length > 0 ? params.selectedPlatforms[0] : undefined,
                sort_by: params.sortColumn,
                sort_order: params.sortDirection || 'desc',
              };

              // Remove undefined values
              Object.keys(eventsParams).forEach(key => {
                if (eventsParams[key as keyof typeof eventsParams] === undefined) {
                  delete eventsParams[key as keyof typeof eventsParams];
                }
              });

              console.log(`Frontend: API request for category ${category}:`, eventsParams);
              return apiClient.getEvents(eventsParams);
            });
          } else if (hasMultiplePlatforms) {
            // Multiple platforms, single or no category
            apiCallPromises = params.selectedPlatforms!.map(async (platform) => {
              const eventsParams = {
                limit: params.limit || API_CONFIG.LIMITS.DEFAULT_LIMIT,
                offset: params.offset || 0,
                search: params.searchTerm,
                category: params.selectedCategories && params.selectedCategories.length > 0 ? params.selectedCategories[0] : undefined,
                platform: platform,
                sort_by: params.sortColumn,
                sort_order: params.sortDirection || 'desc',
              };

              // Remove undefined values
              Object.keys(eventsParams).forEach(key => {
                if (eventsParams[key as keyof typeof eventsParams] === undefined) {
                  delete eventsParams[key as keyof typeof eventsParams];
                }
              });

              console.log(`Frontend: API request for platform ${platform}:`, eventsParams);
              return apiClient.getEvents(eventsParams);
            });
          }

          const results = await Promise.all(apiCallPromises);

          // Combine results and deduplicate by event_id
          const eventMap = new Map();
          results.forEach((result: import('../types').ApiResponse) => {
            if (result.events) {
              result.events.forEach((event: MarketEvent) => {
                eventMap.set(event.event_id, event);
              });
            }
            totalEventsCount = Math.max(totalEventsCount, result.total || 0);
          });

          allEventsData = Array.from(eventMap.values());

          // Sort the combined results if needed
          if (params.sortColumn && params.sortDirection) {
            allEventsData.sort((a, b) => {
              let aVal = a[params.sortColumn! as keyof MarketEvent];
              let bVal = b[params.sortColumn! as keyof MarketEvent];

              if (params.sortColumn === 'end_date') {
                aVal = new Date(a.end_date || a.endDate || '').getTime();
                bVal = new Date(b.end_date || b.endDate || '').getTime();
              }

              const aValue = aVal ?? 0;
              const bValue = bVal ?? 0;

              if (params.sortDirection === 'asc') {
                return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
              } else {
                return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
              }
            });
          }

          const filterCount = (params.selectedCategories?.length || 0) + (params.selectedPlatforms?.length || 0);
          console.log(`Frontend: Combined ${allEventsData.length} unique events from ${filterCount} filters`);

        } else {
          // Single category or no category filter
          const eventsParams = {
            limit: params.limit || API_CONFIG.LIMITS.DEFAULT_LIMIT,
            offset: params.offset || 0,
            search: params.searchTerm,
            category: params.selectedCategories && params.selectedCategories.length > 0 ? params.selectedCategories[0] : undefined,
            platform: params.selectedPlatforms && params.selectedPlatforms.length > 0 ? params.selectedPlatforms[0] : undefined,
            sort_by: params.sortColumn,
            sort_order: params.sortDirection || 'desc',
          };

          // Remove undefined values
          Object.keys(eventsParams).forEach(key => {
            if (eventsParams[key as keyof typeof eventsParams] === undefined) {
              delete eventsParams[key as keyof typeof eventsParams];
            }
          });

          console.log('Frontend: API request params:', eventsParams);
          const data = await apiClient.getEvents(eventsParams);
          allEventsData = data.events || [];
          totalEventsCount = data.total || 0;
        }

        setTotalEvents(totalEventsCount);

        // Fetch summary statistics from API
        const stats = await fetchStats();

        // Update state
        setSummaryStats(stats);
        console.log('Frontend: Setting events, count:', allEventsData.length);
        if (params.searchTerm) {
          console.log('Frontend: Search results - first few titles:', allEventsData.slice(0, 3).map(e => e.title));
        }
        if (params.selectedCategories && params.selectedCategories.length > 0) {
          console.log('Frontend: Category filter results - categories:', params.selectedCategories, 'events count:', allEventsData.length);
        }
        setAllEvents(allEventsData);
        setRetryCount(0);
        setInitialLoad(false);

      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to fetch market data";
        setError(errorMessage);

        if (retryCount < API_CONFIG.LIMITS.MAX_RETRIES) {
          setTimeout(() => {
            setRetryCount((prev) => prev + 1);
          }, 1000); // Reduced retry delay
        }
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [fetchStats, retryCount, params.searchTerm, params.selectedCategories, params.selectedPlatforms, params.sortColumn, params.sortDirection, params.limit, params.offset]);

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
