"use client";

import { useMemo, useState } from "react";
import { COLORS } from "@/lib/constants";
import { formatUsd, formatPct } from "@/lib/formatters";
import { useTickers, useMarketChart } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import KpiCounter from "@/components/widgets/KpiCounter";
import NilBarChart from "@/components/charts/NilBarChart";
import NilAreaChart from "@/components/charts/NilAreaChart";
import DonutChart from "@/components/charts/DonutChart";
import DataTable from "@/components/charts/DataTable";
import LoadingChart from "@/components/ui/LoadingChart";
import ErrorState from "@/components/ui/ErrorState";
import CexPerps from "./CexPerps";

type CexSubTab = "spot" | "perps";

const TARGET_COLORS: Record<string, string> = {
  USDT: COLORS.green,
  BTC: "#F7931A",
  ETH: "#627EEA",
  USDC: "#2775CA",
  USD: "#85BB65",
};

export default function CexAnalytics() {
  const [subTab, setSubTab] = useState<CexSubTab>("spot");
  const { data: tickers, loading: tickersLoading, error: tickersError, refetch: refetchTickers } = useTickers();
  const { data: chartData, loading: chartLoading, error: chartError, refetch: refetchChart } = useMarketChart("30");

  // Total CEX 24h volume
  const cexVolume = useMemo(() => {
    if (!tickers) return 0;
    return tickers.reduce((sum, t) => sum + (t.converted_volume?.usd ?? 0), 0);
  }, [tickers]);

  // Volume by Exchange (top 10)
  const exchangeVolData = useMemo(() => {
    if (!tickers) return [];
    const byExchange: Record<string, number> = {};
    for (const t of tickers) {
      const name = t.market?.name ?? "Unknown";
      byExchange[name] = (byExchange[name] ?? 0) + (t.converted_volume?.usd ?? 0);
    }
    return Object.entries(byExchange)
      .map(([exchange, volume]) => ({ exchange, volume }))
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 10);
  }, [tickers]);

  // Volume by Trading Pair (target currency donut)
  const pairDonutData = useMemo(() => {
    if (!tickers) return [];
    const byTarget: Record<string, number> = {};
    for (const t of tickers) {
      const target = t.target ?? "Other";
      byTarget[target] = (byTarget[target] ?? 0) + (t.converted_volume?.usd ?? 0);
    }
    const sorted = Object.entries(byTarget)
      .map(([name, value]) => ({
        name,
        value,
        color: TARGET_COLORS[name] ?? COLORS.darkGreen,
      }))
      .sort((a, b) => b.value - a.value);
    // Keep top 5, merge rest into "Other"
    if (sorted.length > 5) {
      const top = sorted.slice(0, 5);
      const otherVal = sorted.slice(5).reduce((s, x) => s + x.value, 0);
      top.push({ name: "Other", value: otherVal, color: COLORS.muted });
      return top;
    }
    return sorted;
  }, [tickers]);

  // Exchange Price Comparison table
  const exchangeTableData = useMemo(() => {
    if (!tickers) return [];
    return [...tickers]
      .sort((a, b) => (b.converted_volume?.usd ?? 0) - (a.converted_volume?.usd ?? 0))
      .map((t) => ({
        exchange: t.market?.name ?? "Unknown",
        pair: `${t.base}/${t.target}`,
        last_price: t.last,
        spread: t.bid_ask_spread_percentage,
        trust_score: t.trust_score ?? "N/A",
        volume_usd: t.converted_volume?.usd ?? 0,
      }));
  }, [tickers]);

  const exchangeTableColumns = [
    { key: "exchange", label: "Exchange" },
    { key: "pair", label: "Pair" },
    { key: "last_price", label: "Last Price", align: "right" as const, format: (v: unknown) => formatUsd(v) },
    { key: "spread", label: "Spread %", align: "right" as const, format: (v: unknown) => formatPct(v) },
    { key: "trust_score", label: "Trust Score", align: "center" as const },
  ];

  // Bid/Ask Spread by Exchange
  const spreadData = useMemo(() => {
    if (!tickers) return [];
    const byExchange: Record<string, { total: number; count: number }> = {};
    for (const t of tickers) {
      const name = t.market?.name ?? "Unknown";
      if (!byExchange[name]) byExchange[name] = { total: 0, count: 0 };
      byExchange[name].total += t.bid_ask_spread_percentage ?? 0;
      byExchange[name].count += 1;
    }
    return Object.entries(byExchange)
      .map(([exchange, { total, count }]) => ({
        exchange,
        avg_spread: count > 0 ? total / count : 0,
      }))
      .sort((a, b) => a.avg_spread - b.avg_spread)
      .slice(0, 10);
  }, [tickers]);

  // CEX Volume Over Time
  const volumeOverTimeData = useMemo(() => {
    if (!chartData?.total_volumes) return [];
    return chartData.total_volumes.map(([t, v]) => ({ timestamp: t, volume: v }));
  }, [chartData]);

  return (
    <div className="space-y-4">
      {/* Sub-tab toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setSubTab("spot")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            subTab === "spot"
              ? "bg-nil-green text-nil-bg"
              : "bg-nil-card text-nil-muted hover:text-white"
          }`}
        >
          Spot
        </button>
        <button
          onClick={() => setSubTab("perps")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            subTab === "perps"
              ? "bg-nil-green text-nil-bg"
              : "bg-nil-card text-nil-muted hover:text-white"
          }`}
        >
          Perpetuals
        </button>
      </div>

      {subTab === "spot" ? (
        <>
          {/* CEX 24h Volume KPI */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <KpiCounter
              label="CEX 24h Volume"
              value={cexVolume || null}
              prefix="$"
              loading={tickersLoading}
            />
          </div>

          {/* Volume by Exchange + Volume by Trading Pair */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card title="Volume by Exchange (24h)">
              {tickersLoading ? (
                <LoadingChart height={350} />
              ) : tickersError ? (
                <ErrorState message={tickersError} onRetry={refetchTickers} />
              ) : (
                <NilBarChart
                  data={exchangeVolData}
                  xKey="exchange"
                  series={[{ dataKey: "volume", name: "Volume (USD)", color: COLORS.green }]}
                  height={350}
                  layout="vertical"
                  valuePrefix="$"
                />
              )}
            </Card>

            <Card title="Volume by Trading Pair">
              {tickersLoading ? (
                <LoadingChart height={350} />
              ) : tickersError ? (
                <ErrorState message={tickersError} onRetry={refetchTickers} />
              ) : (
                <DonutChart data={pairDonutData} height={350} valuePrefix="$" />
              )}
            </Card>
          </div>

          {/* Bid/Ask Spread + CEX Volume Over Time */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card title="Avg Bid/Ask Spread by Exchange">
              {tickersLoading ? (
                <LoadingChart height={300} />
              ) : tickersError ? (
                <ErrorState message={tickersError} onRetry={refetchTickers} />
              ) : (
                <NilBarChart
                  data={spreadData}
                  xKey="exchange"
                  series={[{ dataKey: "avg_spread", name: "Avg Spread %", color: COLORS.green }]}
                  height={300}
                  layout="vertical"
                />
              )}
            </Card>

            <Card title="CEX Volume Over Time (30d)">
              {chartLoading ? (
                <LoadingChart height={300} />
              ) : chartError ? (
                <ErrorState message={chartError} onRetry={refetchChart} />
              ) : (
                <NilAreaChart
                  data={volumeOverTimeData}
                  xKey="timestamp"
                  yKey="volume"
                  height={300}
                  valuePrefix="$"
                />
              )}
            </Card>
          </div>

          {/* Exchange Price Comparison (full width) */}
          <Card title="Exchange Price Comparison">
            {tickersLoading ? (
              <LoadingChart height={300} />
            ) : tickersError ? (
              <ErrorState message={tickersError} onRetry={refetchTickers} />
            ) : (
              <DataTable columns={exchangeTableColumns} data={exchangeTableData} maxRows={20} />
            )}
          </Card>
        </>
      ) : (
        <CexPerps />
      )}
    </div>
  );
}
