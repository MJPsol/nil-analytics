"use client";

import { useState, useEffect, useCallback } from "react";
import type {
  CoinGeckoPrice,
  CoinGeckoCoinData,
  CoinGeckoTicker,
  MarketChartData,
  TimeRange,
  MexcTicker,
  MexcFundingRate,
  MexcKlineData,
} from "./types";

// ---------------------------------------------------------------------------
// Generic fetch hook
// ---------------------------------------------------------------------------
interface UseFetchResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

function useFetch<T>(url: string, refreshInterval?: number): UseFetchResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const refetch = useCallback(() => {
    setTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      // Stale-while-revalidate: only show loading skeleton on initial fetch
      if (!data) {
        setLoading(true);
      }
      setError(null);
      try {
        const res = await fetch(url);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }
        const json = (await res.json()) as T;
        if (!cancelled) {
          setData(json);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unknown error");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();

    let intervalId: ReturnType<typeof setInterval> | undefined;
    if (refreshInterval && refreshInterval > 0) {
      intervalId = setInterval(fetchData, refreshInterval * 1000);
    }

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, refreshInterval, tick]);

  return { data, loading, error, refetch };
}

// ---------------------------------------------------------------------------
// Domain-specific hooks
// ---------------------------------------------------------------------------

/** Live NIL price, refreshed every 60 seconds. */
export function usePrice(): UseFetchResult<CoinGeckoPrice> {
  return useFetch<CoinGeckoPrice>("/api/coingecko/price", 60);
}

/** Detailed coin data (market data, supply, ATH/ATL). */
export function useCoinData(): UseFetchResult<CoinGeckoCoinData> {
  return useFetch<CoinGeckoCoinData>("/api/coingecko/coin");
}

/** Market chart data for the given time range. */
export function useMarketChart(days: TimeRange): UseFetchResult<MarketChartData> {
  return useFetch<MarketChartData>(`/api/coingecko/market-chart?days=${days}`);
}

/** Exchange tickers for NIL. */
export function useTickers(): UseFetchResult<CoinGeckoTicker[]> {
  return useFetch<CoinGeckoTicker[]>("/api/coingecko/tickers");
}

/** Results for a Dune query by ID. */
export function useDuneQuery(
  queryId: number,
): UseFetchResult<Record<string, unknown>[]> {
  return useFetch<Record<string, unknown>[]>(`/api/dune/${queryId}`);
}

// ---------------------------------------------------------------------------
// MEXC hooks
// ---------------------------------------------------------------------------

/** MEXC NIL_USDT perpetual ticker, refreshed every 60 seconds. */
export function useMexcTicker(): UseFetchResult<MexcTicker> {
  return useFetch<MexcTicker>("/api/mexc/ticker", 60);
}

/** MEXC NIL_USDT funding rate history (latest 100 snapshots). */
export function useMexcFundingHistory(): UseFetchResult<MexcFundingRate[]> {
  return useFetch<MexcFundingRate[]>("/api/mexc/funding-history");
}

/** MEXC NIL_USDT hourly kline data (last 7 days). */
export function useMexcKline(): UseFetchResult<MexcKlineData> {
  return useFetch<MexcKlineData>("/api/mexc/kline");
}
