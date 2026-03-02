import { MEXC_BASE_URL, MEXC_SYMBOL, CACHE_TTL } from "./constants";
import { getCached, setCache } from "./cache";
import type {
  MexcTicker,
  MexcFundingHistoryResponse,
  MexcKlineData,
} from "./types";

// ---------------------------------------------------------------------------
// Shared fetch helper with retry
// ---------------------------------------------------------------------------
const MAX_RETRIES = 3;
const DEFAULT_BACKOFF_MS = 2_000;

interface MexcApiResponse<T> {
  success: boolean;
  code: number;
  message?: string;
  data: T;
}

async function mexcFetch<T>(path: string): Promise<T> {
  const url = `${MEXC_BASE_URL}${path}`;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
    });

    if (res.ok) {
      const json = (await res.json()) as MexcApiResponse<T>;
      if (!json.success) {
        throw new Error(
          `MEXC API error: code ${json.code} - ${json.message ?? "unknown"}`,
        );
      }
      return json.data;
    }

    if (res.status === 429 && attempt < MAX_RETRIES) {
      await new Promise((resolve) =>
        setTimeout(resolve, DEFAULT_BACKOFF_MS * (attempt + 1)),
      );
      continue;
    }

    throw new Error(`MEXC API error: ${res.status} ${res.statusText}`);
  }

  throw new Error("MEXC API: max retries exceeded");
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Fetch the NIL_USDT perpetual ticker. Cached for 60s. */
export async function getMexcTicker(): Promise<MexcTicker> {
  const cacheKey = "mexc:ticker";
  const cached = getCached<MexcTicker>(cacheKey);
  if (cached) return cached;

  const data = await mexcFetch<MexcTicker>(
    `/api/v1/contract/ticker?symbol=${MEXC_SYMBOL}`,
  );
  setCache(cacheKey, data, CACHE_TTL.mexcTicker);
  return data;
}

/** Fetch funding rate history (paginated). Cached for 300s. */
export async function getMexcFundingHistory(
  page = 1,
  pageSize = 100,
): Promise<MexcFundingHistoryResponse> {
  const cacheKey = `mexc:funding:${page}:${pageSize}`;
  const cached = getCached<MexcFundingHistoryResponse>(cacheKey);
  if (cached) return cached;

  const data = await mexcFetch<MexcFundingHistoryResponse>(
    `/api/v1/contract/funding_rate/history?symbol=${MEXC_SYMBOL}&page_num=${page}&page_size=${pageSize}`,
  );
  setCache(cacheKey, data, CACHE_TTL.mexcFunding);
  return data;
}

/** Fetch hourly kline data for the last 7 days. Cached for 300s. */
export async function getMexcKline(): Promise<MexcKlineData> {
  const cacheKey = "mexc:kline";
  const cached = getCached<MexcKlineData>(cacheKey);
  if (cached) return cached;

  const now = Math.floor(Date.now() / 1000);
  const sevenDaysAgo = now - 7 * 24 * 3600;
  const data = await mexcFetch<MexcKlineData>(
    `/api/v1/contract/kline/${MEXC_SYMBOL}?interval=Min60&start=${sevenDaysAgo}&end=${now}`,
  );
  setCache(cacheKey, data, CACHE_TTL.mexcKline);
  return data;
}
