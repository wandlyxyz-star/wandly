import { API_CONFIG } from "./config";
import type { ApiResponse } from "@/components/features/market/types";
import { getToken } from "@/lib/utils/tokenStorage";

// Simple in-memory cache
class ApiCache {
  private cache = new Map<string, { data: unknown; timestamp: number; ttl: number }>();

  set(key: string, data: unknown, ttl: number = 60000) { // 1 minute default TTL
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  get(key: string): unknown {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() - item.timestamp > item.ttl) {
      this.cache.delete(key);
      return null;
    }

    return item.data;
  }

  clear() {
    this.cache.clear();
  }
}

class ApiClient {
  private baseUrl: string;
  private apiKey: string;
  private cache = new ApiCache();
  private abortController: AbortController | null = null;

  constructor() {
    this.baseUrl = API_CONFIG.BASE_URL;
    this.apiKey = API_CONFIG.API_KEY;
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit & { useCache?: boolean; cacheTTL?: number; params?: URLSearchParams; requiresAuth?: boolean }
  ): Promise<T> {
    const { useCache, cacheTTL, params, requiresAuth, ...fetchOptions } = options || {};

    // Build full URL to real API
    const queryString = params ? `?${params.toString()}` : '';
    const url = `${this.baseUrl}${endpoint}${queryString}`;
    const cacheKey = `${url}_${JSON.stringify(fetchOptions.headers || {})}`;

    // Check cache first
    if (useCache !== false) {
      const cached = this.cache.get(cacheKey);
      if (cached) {
        return cached as T;
      }
    }

    // Don't cancel previous requests during auto-loading to allow parallel processing
    // Only cancel if it's been more than 30 seconds (stale request)
    if (this.abortController && !this.abortController.signal.aborted) {
      // Allow multiple concurrent requests for pagination
      // this.abortController.abort();
    }

    // Create individual controller for this request
    const requestController = new AbortController();

    let response: Response;

    try {
      // Create timeout
      const timeoutId = setTimeout(() => {
        requestController.abort();
      }, API_CONFIG.LIMITS.REQUEST_TIMEOUT);

      // Get auth token if available
      const token = getToken();

      const headers: Record<string, string> = {
        ...API_CONFIG.HEADERS,
        ...(fetchOptions?.headers as Record<string, string> || {}),
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      response = await fetch(url, {
        method: "GET",
        headers,
        signal: requestController.signal,
        ...fetchOptions,
      });

      clearTimeout(timeoutId);
    } catch (fetchError: unknown) {
      if (fetchError instanceof Error && (fetchError.name === 'AbortError' || fetchError.name === 'TimeoutError')) {
        throw new Error('Request timed out');
      }

      const errorMessage = fetchError instanceof Error ? fetchError.message : 'Unknown network error';
      throw new Error(`Failed to fetch: ${errorMessage}`);
    }

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new Error(
        `API request failed: ${response.status} ${response.statusText} - ${errorText}`
      );
    }

    let data: T;
    try {
      data = await response.json() as T;
    } catch {
      throw new Error('Failed to parse API response');
    }

    // Cache the response
    if (useCache !== false) {
      this.cache.set(cacheKey, data, cacheTTL || 30000); // 30 seconds default
    }

    return data;
  }

  // Calendar-optimized endpoint (no JOINs, much faster)
  async getCalendarEvents(params?: {
    limit?: number;
    offset?: number;
    start_date?: string;  // Format: ISO 8601 (YYYY-MM-DD)
    end_date?: string;    // Format: ISO 8601 (YYYY-MM-DD)
    platform?: string | string[];
    category?: string | string[];
    status?: string;
  }, useCache: boolean = true): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();

    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.offset) queryParams.append('offset', params.offset.toString());

    // Date range filters
    if (params?.start_date) queryParams.append('start_date', params.start_date);
    if (params?.end_date) queryParams.append('end_date', params.end_date);

    // Status filter (default: active)
    if (params?.status) queryParams.append('status', params.status);

    // Handle multiple categories
    if (params?.category) {
      if (Array.isArray(params.category)) {
        params.category.forEach(cat => {
          if (cat !== 'all') queryParams.append('category', cat);
        });
      } else if (params.category !== 'all') {
        queryParams.append('category', params.category);
      }
    }

    // Handle multiple platforms
    if (params?.platform) {
      if (Array.isArray(params.platform)) {
        params.platform.forEach(plat => {
          if (plat !== 'all') queryParams.append('platform', plat);
        });
      } else if (params.platform !== 'all') {
        queryParams.append('platform', params.platform);
      }
    }

    return this.request<ApiResponse>(API_CONFIG.ENDPOINTS.CALENDAR_EVENTS, {
      useCache,
      cacheTTL: 300000, // 5 minutes cache for calendar
      params: queryParams,
    });
  }

  // Direct API methods
  async getEvents(params?: {
    limit?: number;
    offset?: number;
    search?: string;
    category?: string | string[];
    platform?: string | string[];
    sort_by?: string;
    sort_order?: string;
    end_date_after?: string;  // Format: ISO 8601 (YYYY-MM-DD)
    end_date_before?: string; // Format: ISO 8601 (YYYY-MM-DD)
  }, useCache: boolean = true): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();

    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.offset) queryParams.append('offset', params.offset.toString());
    if (params?.search) queryParams.append('title_search', params.search);

    // Add normalize_categories parameter to ensure categories match the filter categories
    queryParams.append('normalize_categories', 'true');

    // Handle multiple categories
    if (params?.category) {
      if (Array.isArray(params.category)) {
        params.category.forEach(cat => {
          if (cat !== 'all') queryParams.append('category', cat);
        });
      } else if (params.category !== 'all') {
        queryParams.append('category', params.category);
      }
    }

    // Handle multiple platforms
    if (params?.platform) {
      if (Array.isArray(params.platform)) {
        params.platform.forEach(plat => {
          if (plat !== 'all') queryParams.append('platform', plat);
        });
      } else if (params.platform !== 'all') {
        queryParams.append('platform', params.platform);
      }
    }

    if (params?.sort_by) queryParams.append('sort_by', params.sort_by);
    if (params?.sort_order) queryParams.append('sort_order', params.sort_order);

    // Date range filters (backend uses end_date_after/before)
    if (params?.end_date_after) queryParams.append('end_date_after', params.end_date_after);
    if (params?.end_date_before) queryParams.append('end_date_before', params.end_date_before);

    return this.request<ApiResponse>(API_CONFIG.ENDPOINTS.EVENTS, {
      useCache,
      cacheTTL: 60000, // 1 minute cache
      params: queryParams,
    });
  }

  async getStats(): Promise<unknown> {
    return this.request<unknown>(API_CONFIG.ENDPOINTS.STATS, {
      useCache: true,
      cacheTTL: 120000, // 2 minutes cache for stats
    });
  }

  async getCategories(): Promise<{ categories: Array<{ category: string; events_count: number; [key: string]: unknown }> }> {
    const queryParams = new URLSearchParams({
      normalize: 'true'
    });

    return this.request<{ categories: Array<{ category: string; events_count: number; [key: string]: unknown }> }>(API_CONFIG.ENDPOINTS.CATEGORIES, {
      useCache: true,
      cacheTTL: 300000, // 5 minutes cache for categories
      params: queryParams,
    });
  }

  async getPlatforms(): Promise<unknown> {
    return this.request<unknown>(API_CONFIG.ENDPOINTS.PLATFORMS, {
      useCache: true,
      cacheTTL: 300000, // 5 minutes cache for platforms
    });
  }

  async getEventMarkets(eventId: string): Promise<unknown> {
    const queryParams = new URLSearchParams({
      normalize_categories: 'false',
      include_markets: 'true',
      include_outcomes: 'true'
    });

    return this.request<unknown>(`/events/${eventId}`, {
      useCache: true,
      cacheTTL: 60000, // 1 minute cache
      params: queryParams,
    });
  }

  async getArbitrageOpportunities(limit: number = 1): Promise<unknown> {
    const queryParams = new URLSearchParams();
    if (limit) queryParams.append('limit', limit.toString());

    return this.request<unknown>(API_CONFIG.ENDPOINTS.ARBITRAGE, {
      useCache: true,
      cacheTTL: 30000, // 30 seconds cache for arbitrage
      params: queryParams,
    });
  }

  async getArbitrageStats(): Promise<unknown> {
    return this.request<unknown>(API_CONFIG.ENDPOINTS.ARBITRAGE_STATS, {
      useCache: true,
      cacheTTL: 30000, // 30 seconds cache for stats
      requiresAuth: false, // Public endpoint
    });
  }

  // Competition endpoints
  async getCurrentCompetition(): Promise<unknown> {
    return this.request<unknown>(API_CONFIG.ENDPOINTS.COMPETITION_CURRENT, {
      useCache: true,
      cacheTTL: 60000, // 1 minute cache
    });
  }

  async getCompetitionLeaderboard(params?: {
    leaderboard_type?: 'pnl_total' | 'pnl_percentage';
    min_trades?: number;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<unknown> {
    const queryParams = new URLSearchParams();

    if (params?.leaderboard_type) queryParams.append('type', params.leaderboard_type);
    if (params?.min_trades) queryParams.append('min_trades', params.min_trades.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.offset) queryParams.append('offset', params.offset.toString());

    return this.request<unknown>(API_CONFIG.ENDPOINTS.COMPETITION_LEADERBOARD, {
      useCache: true,
      cacheTTL: 30000, // 30 seconds cache for leaderboard
      params: queryParams,
    });
  }

  async getCompetitionUserStats(address: string): Promise<unknown> {
    const queryParams = new URLSearchParams({
      address: address.toLowerCase()
    });

    return this.request<unknown>(API_CONFIG.ENDPOINTS.COMPETITION_USER_STATS, {
      useCache: true,
      cacheTTL: 30000, // 30 seconds cache
      params: queryParams,
    });
  }

  async joinCompetition(address: string, signature: string): Promise<unknown> {
    return this.request<unknown>(API_CONFIG.ENDPOINTS.COMPETITION_JOIN, {
      method: 'POST',
      body: JSON.stringify({ address: address.toLowerCase(), signature }),
      useCache: false,
    });
  }

  async getCompetitionUserPositions(address: string, params?: {
    status?: 'open' | 'closed' | 'all';
    limit?: number;
    offset?: number;
  }): Promise<unknown> {
    const queryParams = new URLSearchParams({
      address: address.toLowerCase()
    });

    if (params?.status && params.status !== 'all') queryParams.append('status', params.status);
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.offset) queryParams.append('offset', params.offset.toString());

    return this.request<unknown>(API_CONFIG.ENDPOINTS.COMPETITION_USER_POSITIONS, {
      useCache: true,
      cacheTTL: 30000, // 30 seconds cache
      params: queryParams,
    });
  }

  clearCache() {
    this.cache.clear();
  }

  cancelRequests() {
    if (this.abortController) {
      this.abortController.abort();
    }
  }
}

export const apiClient = new ApiClient();
