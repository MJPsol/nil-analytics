"use client";

import { useMemo } from "react";
import { COLORS, DUNE_QUERY_IDS } from "@/lib/constants";
import { truncateAddress, formatUsd, formatNumber } from "@/lib/formatters";
import { useDuneQuery } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import KpiCounter from "@/components/widgets/KpiCounter";
import NilAreaChart from "@/components/charts/NilAreaChart";
import NilBarChart from "@/components/charts/NilBarChart";
import DataTable from "@/components/charts/DataTable";
import LoadingChart from "@/components/ui/LoadingChart";
import ErrorState from "@/components/ui/ErrorState";

export default function DexAnalytics() {
  // Queries in the same order as DUNE_QUERY_IDS
  const { data: kpiRows, loading: kpiLoading } = useDuneQuery(DUNE_QUERY_IDS.kpiSummary);
  const { data: cumVolRows, loading: cumVolLoading, error: cumVolError, refetch: refetchCumVol } = useDuneQuery(DUNE_QUERY_IDS.cumulativeVolume);
  const { data: priceRows, loading: priceLoading, error: priceError, refetch: refetchPrice } = useDuneQuery(DUNE_QUERY_IDS.priceOverTime);
  const { data: buySellRows, loading: buySellLoading, error: buySellError, refetch: refetchBuySell } = useDuneQuery(DUNE_QUERY_IDS.buySellVolume);
  const { data: traderRows, loading: traderLoading, error: traderError, refetch: refetchTrader } = useDuneQuery(DUNE_QUERY_IDS.dailyTraders);
  const { data: topTraderRows, loading: topTraderLoading, error: topTraderError, refetch: refetchTopTrader } = useDuneQuery(DUNE_QUERY_IDS.topTraders);
  const { data: sizeDistRows, loading: sizeDistLoading, error: sizeDistError, refetch: refetchSizeDist } = useDuneQuery(DUNE_QUERY_IDS.tradeSizeDistribution);
  const { data: largestTradeRows, loading: largestLoading, error: largestError, refetch: refetchLargest } = useDuneQuery(DUNE_QUERY_IDS.largestTrades);
  const { data: newRetRows, loading: newRetLoading, error: newRetError, refetch: refetchNewRet } = useDuneQuery(DUNE_QUERY_IDS.newVsReturning);
  const { data: heatmapRows, loading: heatmapLoading, error: heatmapError, refetch: refetchHeatmap } = useDuneQuery(DUNE_QUERY_IDS.tradingHeatmap);
  const { data: holderRows, loading: holderLoading, error: holderError, refetch: refetchHolder } = useDuneQuery(DUNE_QUERY_IDS.holderCount);
  const { data: concRows, loading: concLoading, error: concError, refetch: refetchConc } = useDuneQuery(DUNE_QUERY_IDS.tokenConcentration);

  const kpi = kpiRows?.[0];

  // --- Cumulative Volume (also has daily_volume) ---
  const cumVolData = useMemo(() => {
    if (!cumVolRows) return [];
    return cumVolRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        cumulative_volume: Number(r.cumulative_volume_usd ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [cumVolRows]);

  const dailyVolData = useMemo(() => {
    if (!cumVolRows) return [];
    return cumVolRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        daily_volume: Number(r.daily_volume ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [cumVolRows]);

  // --- Price Over Time (query returns rows per day+pair, take median across pairs) ---
  const priceChartData = useMemo(() => {
    if (!priceRows) return [];
    // Group by day, average the median_price_usd across pairs
    const byDay: Record<string, { total: number; count: number }> = {};
    for (const r of priceRows) {
      const day = String(r.day ?? "").slice(0, 10);
      const price = Number(r.median_price_usd ?? 0);
      if (!byDay[day]) byDay[day] = { total: 0, count: 0 };
      byDay[day].total += price;
      byDay[day].count += 1;
    }
    return Object.entries(byDay)
      .map(([day, { total, count }]) => ({
        day,
        median_price_usd: count > 0 ? total / count : 0,
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [priceRows]);

  // --- Buy vs Sell Volume (pivot from trade_type rows to buy/sell columns) ---
  const buySellData = useMemo(() => {
    if (!buySellRows) return [];
    const byDay: Record<string, { buy_volume: number; sell_volume: number }> = {};
    for (const r of buySellRows) {
      const day = String(r.day ?? "").slice(0, 10);
      const vol = Number(r.volume_usd ?? 0);
      const type = String(r.trade_type ?? "");
      if (!byDay[day]) byDay[day] = { buy_volume: 0, sell_volume: 0 };
      if (type.includes("Buy")) byDay[day].buy_volume += vol;
      else byDay[day].sell_volume += vol;
    }
    return Object.entries(byDay)
      .map(([day, vals]) => ({ day, ...vals }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [buySellRows]);

  // --- Daily Traders ---
  const traderData = useMemo(() => {
    if (!traderRows) return [];
    return traderRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        unique_traders: Number(r.unique_traders ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [traderRows]);

  // --- Top Traders table (field is trader_address, not trader) ---
  const topTraderColumns = [
    { key: "trader_address", label: "Trader", format: (v: unknown) => truncateAddress(v) },
    { key: "num_swaps", label: "Swaps", align: "right" as const, format: (v: unknown) => formatNumber(v) },
    { key: "total_volume_usd", label: "Total Volume", align: "right" as const, format: (v: unknown) => formatUsd(v) },
    { key: "buy_volume_usd", label: "Buy Volume", align: "right" as const, format: (v: unknown) => formatUsd(v) },
    { key: "sell_volume_usd", label: "Sell Volume", align: "right" as const, format: (v: unknown) => formatUsd(v) },
  ];

  // --- Trade Size Distribution ---
  const sizeDistData = useMemo(() => {
    if (!sizeDistRows) return [];
    return sizeDistRows.map((r) => ({
      size_bucket: String(r.size_bucket ?? ""),
      num_trades: Number(r.num_trades ?? 0),
    }));
  }, [sizeDistRows]);

  // --- Largest Trades table ---
  const largestTradeColumns = [
    { key: "block_time", label: "Time", format: (v: unknown) => String(v).slice(0, 16).replace("T", " ") },
    { key: "direction", label: "Side" },
    { key: "pair", label: "Pair" },
    { key: "nil_amount", label: "NIL Amount", align: "right" as const, format: (v: unknown) => formatNumber(v) },
    { key: "usd_value", label: "USD Value", align: "right" as const, format: (v: unknown) => formatUsd(v) },
    { key: "trader", label: "Trader", format: (v: unknown) => truncateAddress(v) },
  ];

  // --- New vs Returning ---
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

  // --- Trading Heatmap table ---
  const heatmapData = useMemo(() => {
    if (!heatmapRows) return [];
    return heatmapRows
      .map((r) => ({
        day_name: String(r.day_name ?? ""),
        hour_utc: String(r.hour_utc ?? ""),
        trade_count: Number(r.trade_count ?? 0),
        volume_usd: Number(r.volume_usd ?? 0),
      }))
      .sort((a, b) => {
        const dayOrder: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
        const dayDiff = (dayOrder[a.day_name] ?? 0) - (dayOrder[b.day_name] ?? 0);
        return dayDiff !== 0 ? dayDiff : a.hour_utc.localeCompare(b.hour_utc);
      });
  }, [heatmapRows]);

  const heatmapColumns = [
    { key: "day_name", label: "Day" },
    { key: "hour_utc", label: "Hour (UTC)" },
    { key: "trade_count", label: "Trades", align: "right" as const, format: (v: unknown) => formatNumber(v) },
    { key: "volume_usd", label: "Volume (USD)", align: "right" as const, format: (v: unknown) => formatUsd(v) },
  ];

  // --- Holder Count Over Time ---
  const holderData = useMemo(() => {
    if (!holderRows) return [];
    return holderRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        holder_count: Number(r.holder_count ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [holderRows]);

  // --- Token Concentration (Top Holders) ---
  const concentrationData = useMemo(() => {
    if (!concRows) return [];
    return concRows.map((r) => ({
      address: truncateAddress(r.address),
      balance: Number(r.balance ?? 0),
    }));
  }, [concRows]);

  return (
    <div className="space-y-4">
      {/* 1. KPI Summary */}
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

      {/* 2. Cumulative Volume + Daily Volume */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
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

        <Card title="Daily Volume">
          {cumVolLoading ? (
            <LoadingChart height={300} />
          ) : cumVolError ? (
            <ErrorState message={cumVolError} onRetry={refetchCumVol} />
          ) : (
            <NilBarChart
              data={dailyVolData}
              xKey="day"
              series={[{ dataKey: "daily_volume", name: "Volume (USD)", color: COLORS.green }]}
              height={300}
              valuePrefix="$"
            />
          )}
        </Card>
      </div>

      {/* 3. Price Over Time */}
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

      {/* 4. Buy vs Sell Volume */}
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

      {/* 5. Daily Unique Traders */}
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

      {/* 6. Trade Size Distribution */}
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

      {/* 7. New vs Returning Traders */}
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

      {/* 8. Ethereum Holder Count Over Time */}
      <Card title="Ethereum Holder Count Over Time">
        {holderLoading ? (
          <LoadingChart height={300} />
        ) : holderError ? (
          <ErrorState message={holderError} onRetry={refetchHolder} />
        ) : (
          <NilAreaChart
            data={holderData}
            xKey="day"
            yKey="holder_count"
            height={300}
          />
        )}
      </Card>

      {/* 9. Token Concentration (Top Holders) */}
      <Card title="Token Concentration (Top Holders)">
        {concLoading ? (
          <LoadingChart height={350} />
        ) : concError ? (
          <ErrorState message={concError} onRetry={refetchConc} />
        ) : (
          <NilBarChart
            data={concentrationData}
            xKey="address"
            series={[{ dataKey: "balance", name: "Balance", color: COLORS.green }]}
            height={350}
            layout="vertical"
          />
        )}
      </Card>

      {/* --- Data Tables --- */}

      {/* 10. Top Traders */}
      <Card title="Top Traders">
        {topTraderLoading ? (
          <LoadingChart height={300} />
        ) : topTraderError ? (
          <ErrorState message={topTraderError} onRetry={refetchTopTrader} />
        ) : (
          <DataTable columns={topTraderColumns} data={topTraderRows ?? []} maxRows={25} />
        )}
      </Card>

      {/* 9. Largest Trades */}
      <Card title="Largest Trades (30d)">
        {largestLoading ? (
          <LoadingChart height={300} />
        ) : largestError ? (
          <ErrorState message={largestError} onRetry={refetchLargest} />
        ) : (
          <DataTable columns={largestTradeColumns} data={largestTradeRows ?? []} maxRows={25} />
        )}
      </Card>

      {/* 10. Trading Activity Heatmap */}
      <Card title="Trading Activity Heatmap">
        {heatmapLoading ? (
          <LoadingChart height={300} />
        ) : heatmapError ? (
          <ErrorState message={heatmapError} onRetry={refetchHeatmap} />
        ) : (
          <DataTable columns={heatmapColumns} data={heatmapData} maxRows={30} />
        )}
      </Card>
    </div>
  );
}
