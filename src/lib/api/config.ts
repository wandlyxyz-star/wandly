// Determina quale URL usare in base alla variabile d'ambiente
const getApiUrl = (): string => {
  const env = process.env.NEXT_PUBLIC_API_ENV || 'production';

  if (env === 'test') {
    return process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8000';
  }

  return process.env.NEXT_PUBLIC_API_URL_PRODUCTION || 'https://api.wandly.xyz';
};

export const API_CONFIG = {
  BASE_URL: getApiUrl(),
  API_KEY: process.env.NEXT_PUBLIC_API_KEY || '',
  // Myriad API configuration
  MYRIAD_API_BASE_URL: process.env.NEXT_PUBLIC_MYRIAD_API_BASE_URL || 'https://api-v2.myriadprotocol.com',
  MYRIAD_API_KEY: process.env.NEXT_PUBLIC_MYRIAD_API_KEY || 'myr_sk_live_s1otx8qszb579g2sqj7y7ozbmktucr3xivy8tcx1zk',
  MYRIAD_NETWORK_ID: 56, // BNB Chain
  ENDPOINTS: {
    STATS: "/stats",
    TRENDING: "/trending",
    PLATFORMS: "/platforms",
    CATEGORIES: "/categories",
    HOME: "/home",
    EVENTS: "/events",
    CALENDAR_EVENTS: "/calendar/events", // Optimized endpoint for calendar (no JOINs)
    EVENT_BY_ID: "/events",
    MARKETS: "/markets",
    MARKET_BY_ID: "/markets",
    MARKET_OUTCOMES: "/markets",
    TOP_MOVERS: "/outcomes/top-movers",
    EVENT_OUTCOMES: "/events",
    // Arbitrage endpoints
    ARBITRAGE: "/arbitrage",
    ARBITRAGE_STATS: "/arbitrage/stats",
    // Web3 Authentication endpoints
    AUTH_BSC_MESSAGE: "/auth/bsc/message",
    AUTH_BSC_VERIFY: "/auth/bsc/verify",
    // Competition endpoints
    COMPETITION_CURRENT: "/competition/current",
    COMPETITION_LEADERBOARD: "/competition/leaderboard",
    COMPETITION_USER_STATS: "/competition/user/stats",
    COMPETITION_JOIN: "/competition/join",
    COMPETITION_USER_POSITIONS: "/competition/user/positions",
  },
  LIMITS: {
    MAX_RETRIES: 3,
    DEFAULT_LIMIT: 100,
    PAGINATION_SIZE: 50,
    MAX_EVENTS: 10000,
    REQUEST_TIMEOUT: 60000, // Increased to 60s for local Docker backend (very slow queries)
  },
  HEADERS: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'X-API-Key': process.env.NEXT_PUBLIC_API_KEY || LOCAL_API_KEY,
  },
} as const;

