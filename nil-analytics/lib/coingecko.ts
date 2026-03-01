import { COINGECKO_BASE_URL, COINGECKO_ID, CACHE_TTL } from "./constants";
import type { CoinGeckoPrice, CoinGeckoCoinData, CoinGeckoTicker, MarketChartData, TimeRange } from "./types";

// ---------------------------------------------------------------------------
// In-memory cache
// ---------------------------------------------------------------------------
interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry<unknown>>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCache<T>(key: string, data: T, ttlSeconds: number): void {
  cache.set(key, { data, expiresAt: Date.now() + ttlSeconds * 1000 });
}

// ---------------------------------------------------------------------------
// Shared fetch helper
// ---------------------------------------------------------------------------
function buildHeaders(): HeadersInit {
  const headers: HeadersInit = { Accept: "application/json" };
  const apiKey = process.env.COINGECKO_API_KEY;
  if (apiKey) {
    (headers as Record<string, string>)["x-cg-demo-api-key"] = apiKey;
  }
  return headers;
}

async function cgFetch<T>(path: string): Promise<T> {
  const url = `${COINGECKO_BASE_URL}${path}`;
  const res = await fetch(url, { headers: buildHeaders() });
  if (!res.ok) {
    throw new Error(`CoinGecko API error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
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
  setCache(cacheKey, data, CACHE_TTL.tickers);
  return data.tickers;
}
