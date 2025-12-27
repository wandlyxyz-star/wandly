"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { apiClient } from "@/lib/api";

export interface CalendarEvent {
  id: string;
  title: string;
  end_date: string;
  category: string;
  platform: string;
  url: string;
  total_volume_24h: number;
}

interface DateRange {
  start: Date;
  end: Date;
}

interface CachedData {
  events: CalendarEvent[];
  range: DateRange;
  timestamp: number;
}

const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes (longer cache due to slow API)
const WEEK_BUFFER_DAYS = 7; // Load 1 week before and after current month

interface UseCalendarEventsOptions {
  selectedPlatforms?: string[];
}

export const useCalendarEvents = (options: UseCalendarEventsOptions = {}) => {
  const { selectedPlatforms = [] } = options;
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFetchTime, setLastFetchTime] = useState<number | null>(null);
  const [dataAgeMinutes, setDataAgeMinutes] = useState<number | null>(null);
  const [nextRefreshMinutes, setNextRefreshMinutes] = useState<number | null>(null);
  const cacheRef = useRef<CachedData[]>([]);
  const loadingRangesRef = useRef<Set<string>>(new Set());

  // Update freshness indicators every minute
  useEffect(() => {
    const updateFreshness = () => {
      if (lastFetchTime) {
        const ageMs = Date.now() - lastFetchTime;
        const ageMinutes = Math.floor(ageMs / 60000);
        const remainingMs = CACHE_DURATION - ageMs;
        const remainingMinutes = Math.max(0, Math.ceil(remainingMs / 60000));

        setDataAgeMinutes(ageMinutes);
        setNextRefreshMinutes(remainingMinutes);
      }
    };

    updateFreshness();
    const interval = setInterval(updateFreshness, 60000);
    return () => clearInterval(interval);
  }, [lastFetchTime]);

  // Format date to YYYY-MM-DD
  const formatDate = useCallback((date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  // Get the current month range with buffer (never before today)
  const getCurrentMonthRange = useCallback((): DateRange => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Add week buffer (but never go before today)
    start.setDate(start.getDate() - WEEK_BUFFER_DAYS);
    if (start < today) {
      start.setTime(today.getTime());
    }
    end.setDate(end.getDate() + WEEK_BUFFER_DAYS);

    return { start, end };
  }, []);

  // Check if a range is already cached and valid
  const isCached = useCallback((range: DateRange): boolean => {
    const now = Date.now();
    const cached = cacheRef.current.some((cache) => {
      const isValid = now - cache.timestamp < CACHE_DURATION;
      const coversRange =
        cache.range.start <= range.start && cache.range.end >= range.end;

      if (isValid && coversRange) {
        console.log(`✅ Cache HIT for ${formatDate(range.start)} to ${formatDate(range.end)}`);
        return true;
      }
      return false;
    });

    if (!cached) {
      console.log(`❌ Cache MISS for ${formatDate(range.start)} to ${formatDate(range.end)}`);
    }

    return cached;
  }, [formatDate]);

  // Get events from cache for a specific range
  const getFromCache = useCallback((range: DateRange): CalendarEvent[] => {
    const allEvents: CalendarEvent[] = [];
    const rangeStart = range.start.getTime();
    const rangeEnd = range.end.getTime();

    console.log(`🔍 Looking for events in cache between ${formatDate(range.start)} and ${formatDate(range.end)}`);
    console.log(`📦 Cache has ${cacheRef.current.length} entries`);

    cacheRef.current.forEach((cache, index) => {
      console.log(`   Cache[${index}]: ${formatDate(cache.range.start)} to ${formatDate(cache.range.end)} (${cache.events.length} events)`);

      cache.events.forEach((event) => {
        const eventTime = new Date(event.end_date).getTime();
        if (eventTime >= rangeStart && eventTime <= rangeEnd) {
          // Avoid duplicates
          if (!allEvents.some((e) => e.id === event.id)) {
            allEvents.push(event);
          }
        }
      });
    });

    console.log(`✅ Found ${allEvents.length} events in cache for requested range`);
    return allEvents;
  }, [formatDate]);

  // Fetch events for a specific date range using API filters
  const fetchEventsForRange = useCallback(async (range: DateRange) => {
    const rangeKey = `${range.start.getTime()}-${range.end.getTime()}`;

    // Prevent duplicate requests for the same range
    if (loadingRangesRef.current.has(rangeKey)) {
      return;
    }

    // Check if already cached
    if (isCached(range)) {
      return;
    }

    loadingRangesRef.current.add(rangeKey);

    try {
      const startDateStr = formatDate(range.start);
      const endDateStr = formatDate(range.end);

      console.log(`📅 Fetching events from ${startDateStr} to ${endDateStr}`);

      const allEvents: CalendarEvent[] = [];
      let offset = 0;
      const limit = 500;
      let hasMore = true;

      while (hasMore) {
        const data = await apiClient.getCalendarEvents({
          limit,
          offset,
          start_date: startDateStr,
          end_date: endDateStr,
          status: 'active', // Only fetch active events
        });

        if (!data.events || data.events.length === 0) {
          hasMore = false;
          break;
        }

        // Map and filter events
        const mappedEvents = data.events
          .filter((event: {
            full_event_json?: {
              state?: string;
              closed?: boolean;
              active?: boolean;
              [key: string]: unknown;
            };
          }) => {
            // Filter out expired/resolved events
            const state = event.full_event_json?.state?.toLowerCase();
            const isClosed = event.full_event_json?.closed;

            if (state === "expired" || state === "resolved" || isClosed === true) {
              return false;
            }

            return true;
          })
          .map((event: {
            event_id: string;
            title: string;
            end_date: string;
            category?: string;
            platform?: string;
            markets?: Array<{ platform: string }>;
            url: string;
            total_volume_24h?: number;
          }) => ({
            id: event.event_id,
            title: event.title,
            end_date: event.end_date,
            category: event.category || "General",
            platform: event.markets?.[0]?.platform || event.platform || "Unknown",
            url: event.url,
            total_volume_24h: event.total_volume_24h || 0,
          }));

        allEvents.push(...mappedEvents);

        // Check if there are more events
        const total = data.pagination?.total || data.total || 0;
        offset += limit;
        hasMore = offset < total && data.events.length === limit;

        if (hasMore) {
          console.log(`   📦 Loaded ${allEvents.length} events so far...`);
        }
      }

      console.log(`✅ Loaded ${allEvents.length} events for range ${startDateStr} to ${endDateStr}`);

      // Add to cache
      const now = Date.now();
      cacheRef.current.push({
        events: allEvents,
        range,
        timestamp: now,
      });

      // Update last fetch time for freshness indicator
      setLastFetchTime(now);

      // Clean old cache entries
      cacheRef.current = cacheRef.current.filter(
        (cache) => now - cache.timestamp < CACHE_DURATION
      );

      return allEvents;
    } catch (err) {
      console.error("❌ Error fetching calendar events:", err);
      throw err;
    } finally {
      loadingRangesRef.current.delete(rangeKey);
    }
  }, [isCached, formatDate]);

  // Load initial events (current month + buffer)
  useEffect(() => {
    const loadInitialEvents = async () => {
      try {
        setLoading(true);
        setError(null);

        const range = getCurrentMonthRange();
        await fetchEventsForRange(range);

        const rangeEvents = getFromCache(range);
        setEvents(rangeEvents);
      } catch (err) {
        console.error("Error loading calendar events:", err);
        setError(err instanceof Error ? err.message : "Failed to fetch events");
      } finally {
        setLoading(false);
      }
    };

    loadInitialEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  // Load events for a specific month (never fetch before today)
  const loadMonthEvents = useCallback(async (date: Date) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const start = new Date(date.getFullYear(), date.getMonth(), 1);
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);

    // Add week buffer for adjacent days (but never go before today)
    start.setDate(start.getDate() - WEEK_BUFFER_DAYS);
    if (start < today) {
      start.setTime(today.getTime());
    }
    end.setDate(end.getDate() + WEEK_BUFFER_DAYS);

    const range = { start, end };

    // Check if already loaded
    if (!isCached(range)) {
      await fetchEventsForRange(range);
    }

    // Get a wider range to include pre-fetched adjacent months
    // This ensures we show events from previous/next months in the calendar view
    const extendedStart = new Date(date.getFullYear(), date.getMonth() - 1, 1);
    extendedStart.setDate(extendedStart.getDate() - WEEK_BUFFER_DAYS);

    const extendedEnd = new Date(date.getFullYear(), date.getMonth() + 2, 0);
    extendedEnd.setDate(extendedEnd.getDate() + WEEK_BUFFER_DAYS);

    // Update events with extended range from cache
    const visibleEvents = getFromCache({
      start: extendedStart,
      end: extendedEnd,
    });

    console.log(`📊 Showing ${visibleEvents.length} events for ${date.toLocaleDateString()}`);
    setEvents(visibleEvents);
  }, [fetchEventsForRange, getFromCache, isCached]);

  // Load events for a specific day (never fetch for days in the past)
  const loadDayEvents = useCallback(async (date: Date): Promise<CalendarEvent[]> => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const requestedDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    // Don't fetch events for past days
    if (requestedDay < today) {
      return [];
    }

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const range = { start, end };

    // Check cache first
    let dayEvents = getFromCache(range);

    // If not in cache, fetch from API
    if (dayEvents.length === 0) {
      await fetchEventsForRange(range);
      dayEvents = getFromCache(range);
    }

    return dayEvents;
  }, [fetchEventsForRange, getFromCache]);

  // Helper function to get events for a specific date (from cache only)
  const getEventsForDate = useCallback((date: Date): CalendarEvent[] => {
    return events.filter((event) => {
      const eventDate = new Date(event.end_date);
      const matchesDate =
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear();

      // Apply platform filter if any platforms are selected
      const matchesPlatform =
        selectedPlatforms.length === 0 ||
        selectedPlatforms.some(
          (p) => p.toLowerCase() === event.platform.toLowerCase()
        );

      return matchesDate && matchesPlatform;
    });
  }, [events, selectedPlatforms]);

  // Helper function to get events for a date range (from cache only)
  const getEventsForDateRange = useCallback((startDate: Date, endDate: Date): CalendarEvent[] => {
    return events.filter((event) => {
      const eventDate = new Date(event.end_date);
      const matchesRange = eventDate >= startDate && eventDate <= endDate;

      // Apply platform filter if any platforms are selected
      const matchesPlatform =
        selectedPlatforms.length === 0 ||
        selectedPlatforms.some(
          (p) => p.toLowerCase() === event.platform.toLowerCase()
        );

      return matchesRange && matchesPlatform;
    });
  }, [events, selectedPlatforms]);

  // Pre-fetch adjacent months - DISABLED to prevent infinite loop
  // The prefetch functionality causes infinite loops due to useCallback dependency chains
  // Events will be loaded on-demand when user navigates, which is acceptable UX
  const prefetchAdjacentMonths = useCallback(async (currentDate: Date) => {
    // Disabled - was causing infinite loop
    console.log("🔄 Prefetch disabled to prevent loop");
    return;
  }, []);

  return {
    events,
    loading,
    error,
    dataAgeMinutes,
    nextRefreshMinutes,
    getEventsForDate,
    getEventsForDateRange,
    loadMonthEvents,
    loadDayEvents,
    prefetchAdjacentMonths,
  };
};
