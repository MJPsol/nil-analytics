import { COINGECKO_BASE_URL, COINGECKO_ID, CACHE_TTL } from "./constants";
import { getCached, setCache } from "./cache";
import type {
  CoinGeckoPrice,
  CoinGeckoCoinData,
  CoinGeckoTicker,
  MarketChartData,
  TimeRange,
} from "./types";

// ---------------------------------------------------------------------------
// Shared fetch helper with 429 retry
// ---------------------------------------------------------------------------
function buildHeaders(): HeadersInit {
  const headers: HeadersInit = { Accept: "application/json" };
  const apiKey = process.env.COINGECKO_API_KEY;
  if (apiKey) {
    (headers as Record<string, string>)["x-cg-demo-api-key"] = apiKey;
  }
  return headers;
}

const MAX_RETRIES = 3;
const DEFAULT_BACKOFF_MS = 5_000;

async function cgFetch<T>(path: string): Promise<T> {
  const url = `${COINGECKO_BASE_URL}${path}`;
  const headers = buildHeaders();

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, { headers });

    if (res.ok) {
      return res.json() as Promise<T>;
    }

    // Handle 429 rate limiting with exponential backoff
    if (res.status === 429 && attempt < MAX_RETRIES) {
      const retryAfter = res.headers.get("Retry-After");
      const waitMs = retryAfter
        ? parseInt(retryAfter, 10) * 1000
        : DEFAULT_BACKOFF_MS * (attempt + 1);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      continue;
    }

    throw new Error(`CoinGecko API error: ${res.status} ${res.statusText}`);
  }

  throw new Error("CoinGecko API: max retries exceeded");
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Fetch the live NIL price with 24h change, volume, and market cap.
 * Cached for 60 seconds.
 */
export async function getLivePrice(): Promise<CoinGeckoPrice> {
  const cacheKey = "cg:price";
  const cached = getCached<{ [id: string]: CoinGeckoPrice }>(cacheKey);
  if (cached) return cached[COINGECKO_ID];

  const data = await cgFetch<{ [id: string]: CoinGeckoPrice }>(
    `/simple/price?ids=${COINGECKO_ID}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true`,
  );
  setCache(cacheKey, data, CACHE_TTL.livePrice);
  return data[COINGECKO_ID];
}

/**
 * Fetch detailed coin data (market data, supply, ATH/ATL, etc.).
 * Cached for 300 seconds.
 */
export async function getCoinData(): Promise<CoinGeckoCoinData> {
  const cacheKey = "cg:coin";
  const cached = getCached<CoinGeckoCoinData>(cacheKey);
  if (cached) return cached;

  const data = await cgFetch<CoinGeckoCoinData>(
    `/coins/${COINGECKO_ID}?localization=false&tickers=false&community_data=false&developer_data=false`,
  );
  setCache(cacheKey, data, CACHE_TTL.historical);
  return data;
}

/**
 * Fetch market chart data (price, market cap, volume over time).
 * Cached for 300 seconds per time range.
 */
export async function getMarketChart(days: TimeRange): Promise<MarketChartData> {
  const cacheKey = `cg:chart:${days}`;
  const cached = getCached<MarketChartData>(cacheKey);
  if (cached) return cached;

  const data = await cgFetch<MarketChartData>(
    `/coins/${COINGECKO_ID}/market_chart?vs_currency=usd&days=${days}`,
  );
  setCache(cacheKey, data, CACHE_TTL.historical);
  return data;
}

/**
 * Fetch exchange tickers for NIL.
 * Cached for 300 seconds.
 */
export async function getTickers(): Promise<CoinGeckoTicker[]> {
  const cacheKey = "cg:tickers";
  const cached = getCached<{ tickers: CoinGeckoTicker[] }>(cacheKey);
  if (cached) return cached.tickers;

  const data = await cgFetch<{ tickers: CoinGeckoTicker[] }>(
    `/coins/${COINGECKO_ID}/tickers?include_exchange_logo=false&depth=true`,
  );
  // Filter out DEX tickers — keep only centralized exchanges.
  // DEX entries typically have a contract address as the target (0x…) or
  // a market identifier containing known DEX names.
  const DEX_IDENTIFIERS = ["uniswap", "sushiswap", "pancakeswap", "curve", "balancer", "raydium", "orca"];
  const cexOnly = {
    ...data,
    tickers: data.tickers.filter((t) => {
      const id = t.market?.identifier?.toLowerCase() ?? "";
      if (DEX_IDENTIFIERS.some((dex) => id.includes(dex))) return false;
      // Targets that look like contract addresses (0x + hex)
      if (/^0x[a-fA-F0-9]{10,}/i.test(t.target)) return false;
      return true;
    }),
  };
  setCache(cacheKey, cexOnly, CACHE_TTL.tickers);
  return cexOnly.tickers;
}
