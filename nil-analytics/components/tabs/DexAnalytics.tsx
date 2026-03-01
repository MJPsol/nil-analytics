"use client";

import { useMemo } from "react";
import { COLORS, DUNE_QUERY_IDS } from "@/lib/constants";
import { useDuneQuery } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import KpiCounter from "@/components/widgets/KpiCounter";
import NilAreaChart from "@/components/charts/NilAreaChart";
import NilBarChart from "@/components/charts/NilBarChart";
import DataTable from "@/components/charts/DataTable";
import LoadingChart from "@/components/ui/LoadingChart";
import ErrorState from "@/components/ui/ErrorState";

const PAIR_COLORS = [
  COLORS.green,
  COLORS.darkGreen,
  "#4DA6FF",
  "#FF9D4D",
  "#FF4DA6",
  "#A64DFF",
  "#4DFFA6",
  "#FFD84D",
];

function truncateAddress(addr: unknown): string {
  const s = String(addr ?? "");
  if (s.length <= 10) return s;
  return s.slice(0, 6) + "..." + s.slice(-4);
}

function formatUsd(v: unknown): string {
  const n = Number(v);
  if (isNaN(n)) return "--";
  if (n >= 1_000_000) return "$" + (n / 1_000_000).toFixed(2) + "M";
  if (n >= 1_000) return "$" + (n / 1_000).toFixed(2) + "K";
  return "$" + n.toFixed(2);
}

function formatNumber(v: unknown): string {
  const n = Number(v);
  if (isNaN(n)) return "--";
  return n.toLocaleString();
}

export default function DexAnalytics() {
  const { data: kpiRows, loading: kpiLoading } = useDuneQuery(DUNE_QUERY_IDS.kpiSummary);
  const { data: dailyVolRows, loading: dailyVolLoading, error: dailyVolError, refetch: refetchDailyVol } = useDuneQuery(DUNE_QUERY_IDS.dailyVolumeByPool);
  const { data: cumVolRows, loading: cumVolLoading, error: cumVolError, refetch: refetchCumVol } = useDuneQuery(DUNE_QUERY_IDS.cumulativeVolume);
  const { data: priceRows, loading: priceLoading, error: priceError, refetch: refetchPrice } = useDuneQuery(DUNE_QUERY_IDS.priceOverTime);
  const { data: buySellRows, loading: buySellLoading, error: buySellError, refetch: refetchBuySell } = useDuneQuery(DUNE_QUERY_IDS.buySellVolume);
  const { data: traderRows, loading: traderLoading, error: traderError, refetch: refetchTrader } = useDuneQuery(DUNE_QUERY_IDS.dailyTraders);
  const { data: newRetRows, loading: newRetLoading, error: newRetError, refetch: refetchNewRet } = useDuneQuery(DUNE_QUERY_IDS.newVsReturning);
  const { data: sizeDistRows, loading: sizeDistLoading, error: sizeDistError, refetch: refetchSizeDist } = useDuneQuery(DUNE_QUERY_IDS.tradeSizeDistribution);
  const { data: topTraderRows, loading: topTraderLoading, error: topTraderError, refetch: refetchTopTrader } = useDuneQuery(DUNE_QUERY_IDS.topTraders);

  const kpi = kpiRows?.[0];

  // Pivot daily volume by pool: group by day, with each pair as a separate column
  const { pivotedVolumeData, poolPairs } = useMemo(() => {
    if (!dailyVolRows || dailyVolRows.length === 0) return { pivotedVolumeData: [], poolPairs: [] as string[] };

    const pairsSet = new Set<string>();
    const byDay: Record<string, Record<string, number>> = {};

    for (const row of dailyVolRows) {
      const day = String(row.day ?? "").slice(0, 10);
      const pair = String(row.pair ?? "Unknown");
      const vol = Number(row.volume_usd ?? 0);

      pairsSet.add(pair);
      if (!byDay[day]) byDay[day] = {};
      byDay[day][pair] = (byDay[day][pair] ?? 0) + vol;
    }

    const pairs = Array.from(pairsSet);
    const pivoted = Object.entries(byDay)
      .map(([day, volumes]) => ({ day, ...volumes }))
      .sort((a, b) => a.day.localeCompare(b.day));

    return { pivotedVolumeData: pivoted, poolPairs: pairs };
  }, [dailyVolRows]);

  const poolSeries = useMemo(
    () =>
      poolPairs.map((pair, i) => ({
        dataKey: pair,
        name: pair,
        color: PAIR_COLORS[i % PAIR_COLORS.length],
        stackId: "pool",
      })),
    [poolPairs],
  );

  // Price over time data for line chart (using NilAreaChart)
  const priceChartData = useMemo(() => {
    if (!priceRows) return [];
    return priceRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        median_price_usd: Number(r.median_price_usd ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [priceRows]);

  // Cumulative volume data
  const cumVolData = useMemo(() => {
    if (!cumVolRows) return [];
    return cumVolRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        cumulative_volume: Number(r.cumulative_volume ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [cumVolRows]);

  // Buy vs sell volume data
  const buySellData = useMemo(() => {
    if (!buySellRows) return [];
    return buySellRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        buy_volume: Number(r.buy_volume ?? 0),
        sell_volume: Number(r.sell_volume ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [buySellRows]);

  // Daily traders data
  const traderData = useMemo(() => {
    if (!traderRows) return [];
    return traderRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        unique_traders: Number(r.unique_traders ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [traderRows]);

  // New vs returning data
  const newRetData = useMemo(() => {
    if (!newRetRows) return [];
    return newRetRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        new_traders: Number(r.new_traders ?? 0),
        returning_traders: Number(r.returning_traders ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [newRetRows]);

  // Trade size distribution data
  const sizeDistData = useMemo(() => {
    if (!sizeDistRows) return [];
    return sizeDistRows.map((r) => ({
      size_bucket: String(r.size_bucket ?? ""),
      num_trades: Number(r.num_trades ?? 0),
    }));
  }, [sizeDistRows]);

  // Top traders table columns
  const topTraderColumns = [
    { key: "trader", label: "Trader", format: (v: unknown) => truncateAddress(v) },
    { key: "num_swaps", label: "Swaps", align: "right" as const, format: (v: unknown) => formatNumber(v) },
    { key: "total_volume_usd", label: "Total Volume", align: "right" as const, format: (v: unknown) => formatUsd(v) },
    { key: "buy_volume_usd", label: "Buy Volume", align: "right" as const, format: (v: unknown) => formatUsd(v) },
    { key: "sell_volume_usd", label: "Sell Volume", align: "right" as const, format: (v: unknown) => formatUsd(v) },
  ];

  return (
    <div className="space-y-4">
      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCounter
          label="Total Volume"
          value={kpi ? Number(kpi.total_volume_usd) : null}
          prefix="$"
          loading={kpiLoading}
        />
        <KpiCounter
          label="24h Volume"
          value={kpi ? Number(kpi.volume_24h_usd) : null}
          prefix="$"
          loading={kpiLoading}
        />
        <KpiCounter
          label="Total Swaps"
          value={kpi ? Number(kpi.total_swaps) : null}
          loading={kpiLoading}
        />
        <KpiCounter
          label="Unique Traders"
          value={kpi ? Number(kpi.unique_traders) : null}
          loading={kpiLoading}
        />
      </div>

      {/* Daily Volume by Pool + Cumulative Volume */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Daily Volume by Pool">
          {dailyVolLoading ? (
            <LoadingChart height={300} />
          ) : dailyVolError ? (
            <ErrorState message={dailyVolError} onRetry={refetchDailyVol} />
          ) : (
            <NilBarChart
              data={pivotedVolumeData}
              xKey="day"
              series={poolSeries}
              height={300}
              valuePrefix="$"
            />
          )}
        </Card>

        <Card title="Cumulative Volume">
          {cumVolLoading ? (
            <LoadingChart height={300} />
          ) : cumVolError ? (
            <ErrorState message={cumVolError} onRetry={refetchCumVol} />
          ) : (
            <NilAreaChart
              data={cumVolData}
              xKey="day"
              yKey="cumulative_volume"
              height={300}
              valuePrefix="$"
            />
          )}
        </Card>
      </div>

      {/* Price Over Time + Buy vs Sell */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Price Over Time">
          {priceLoading ? (
            <LoadingChart height={300} />
          ) : priceError ? (
            <ErrorState message={priceError} onRetry={refetchPrice} />
          ) : (
            <NilAreaChart
              data={priceChartData}
              xKey="day"
              yKey="median_price_usd"
              height={300}
              valuePrefix="$"
            />
          )}
        </Card>

        <Card title="Buy vs Sell Volume">
          {buySellLoading ? (
            <LoadingChart height={300} />
          ) : buySellError ? (
            <ErrorState message={buySellError} onRetry={refetchBuySell} />
          ) : (
            <NilBarChart
              data={buySellData}
              xKey="day"
              series={[
                { dataKey: "buy_volume", name: "Buy", color: COLORS.green, stackId: "bs" },
                { dataKey: "sell_volume", name: "Sell", color: COLORS.red, stackId: "bs" },
              ]}
              height={300}
              valuePrefix="$"
            />
          )}
        </Card>
      </div>

      {/* Daily Traders + New vs Returning */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Daily Unique Traders">
          {traderLoading ? (
            <LoadingChart height={300} />
          ) : traderError ? (
            <ErrorState message={traderError} onRetry={refetchTrader} />
          ) : (
            <NilBarChart
              data={traderData}
              xKey="day"
              series={[{ dataKey: "unique_traders", name: "Traders", color: COLORS.green }]}
              height={300}
            />
          )}
        </Card>

        <Card title="New vs Returning Traders">
          {newRetLoading ? (
            <LoadingChart height={300} />
          ) : newRetError ? (
            <ErrorState message={newRetError} onRetry={refetchNewRet} />
          ) : (
            <NilBarChart
              data={newRetData}
              xKey="day"
              series={[
                { dataKey: "new_traders", name: "New", color: COLORS.green, stackId: "nr" },
                { dataKey: "returning_traders", name: "Returning", color: COLORS.darkGreen, stackId: "nr" },
              ]}
              height={300}
            />
          )}
        </Card>
      </div>

      {/* Trade Size Distribution (full width) */}
      <Card title="Trade Size Distribution">
        {sizeDistLoading ? (
          <LoadingChart height={300} />
        ) : sizeDistError ? (
          <ErrorState message={sizeDistError} onRetry={refetchSizeDist} />
        ) : (
          <NilBarChart
            data={sizeDistData}
            xKey="size_bucket"
            series={[{ dataKey: "num_trades", name: "Trades", color: COLORS.green }]}
            height={300}
          />
        )}
      </Card>

      {/* Top Traders Table (full width) */}
      <Card title="Top Traders">
        {topTraderLoading ? (
          <LoadingChart height={300} />
        ) : topTraderError ? (
          <ErrorState message={topTraderError} onRetry={refetchTopTrader} />
        ) : (
          <DataTable columns={topTraderColumns} data={topTraderRows ?? []} maxRows={20} />
        )}
      </Card>
    </div>
  );
}
