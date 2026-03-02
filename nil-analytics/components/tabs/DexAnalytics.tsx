"use client";

import { useMemo } from "react";
import { COLORS, DUNE_QUERY_IDS } from "@/lib/constants";
import { truncateAddress, formatUsd, formatNumber, formatPct } from "@/lib/formatters";
import { useDuneQuery } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import KpiCounter from "@/components/widgets/KpiCounter";
import NilAreaChart from "@/components/charts/NilAreaChart";
import NilBarChart from "@/components/charts/NilBarChart";
import NilLineChart from "@/components/charts/NilLineChart";
import NilScatterChart from "@/components/charts/NilScatterChart";
import DataTable from "@/components/charts/DataTable";
import LoadingChart from "@/components/ui/LoadingChart";
import ErrorState from "@/components/ui/ErrorState";

function EtherscanAddress({ addr }: { addr: unknown }) {
  const s = String(addr ?? "");
  const display = truncateAddress(s);
  if (!s.startsWith("0x") || s.length < 10) return <span>{display}</span>;
  return (
    <a
      href={`https://etherscan.io/address/${s}`}
      target="_blank"
      rel="noopener noreferrer"
      className="text-nil-green hover:underline"
    >
      {display}
    </a>
  );
}

export default function DexAnalytics() {
  // ─── Existing queries ───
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

  // ─── New queries ───
  const { data: poolVolRows, loading: poolVolLoading, error: poolVolError, refetch: refetchPoolVol } = useDuneQuery(DUNE_QUERY_IDS.dailyVolumeByPool);
  const { data: priceImpactRows, loading: priceImpactLoading, error: priceImpactError, refetch: refetchPriceImpact } = useDuneQuery(DUNE_QUERY_IDS.priceImpact);
  const { data: netPressureRows, loading: netPressureLoading, error: netPressureError, refetch: refetchNetPressure } = useDuneQuery(DUNE_QUERY_IDS.netBuySellPressure);
  const { data: avgSizeRows, loading: avgSizeLoading, error: avgSizeError, refetch: refetchAvgSize } = useDuneQuery(DUNE_QUERY_IDS.avgTradeSize);
  const { data: liqRows, loading: liqLoading, error: liqError, refetch: refetchLiq } = useDuneQuery(DUNE_QUERY_IDS.liquidityPoolDepth);
  const { data: weeklyRows, loading: weeklyLoading, error: weeklyError, refetch: refetchWeekly } = useDuneQuery(DUNE_QUERY_IDS.weeklyVolumeTrend);
  const { data: cohortRows, loading: cohortLoading, error: cohortError, refetch: refetchCohort } = useDuneQuery(DUNE_QUERY_IDS.traderCohortRetention);

  const kpi = kpiRows?.[0];

  // ─── Existing data transforms ───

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

  const priceChartData = useMemo(() => {
    if (!priceRows) return [];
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

  const traderData = useMemo(() => {
    if (!traderRows) return [];
    return traderRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        unique_traders: Number(r.unique_traders ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [traderRows]);

  const sizeDistData = useMemo(() => {
    if (!sizeDistRows) return [];
    return sizeDistRows.map((r) => ({
      size_bucket: String(r.size_bucket ?? ""),
      num_trades: Number(r.num_trades ?? 0),
    }));
  }, [sizeDistRows]);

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

  const holderData = useMemo(() => {
    if (!holderRows) return [];
    return holderRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        holder_count: Number(r.holder_count ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [holderRows]);

  const concentrationData = useMemo(() => {
    if (!concRows) return [];
    return concRows.map((r) => ({
      address: truncateAddress(r.address),
      balance: Number(r.balance ?? 0),
    }));
  }, [concRows]);

  // ─── New data transforms ───

  // Daily Volume by Pool → stacked bar chart (pivot pool names into columns)
  const poolVolData = useMemo(() => {
    if (!poolVolRows) return { data: [] as Record<string, unknown>[], pools: [] as string[] };
    const byDay: Record<string, Record<string, number>> = {};
    const poolSet = new Set<string>();
    for (const r of poolVolRows) {
      const day = String(r.day ?? "").slice(0, 10);
      const pool = String(r.pool ?? "unknown");
      const vol = Number(r.volume_usd ?? 0);
      poolSet.add(pool);
      if (!byDay[day]) byDay[day] = {};
      byDay[day][pool] = (byDay[day][pool] || 0) + vol;
    }
    const pools = Array.from(poolSet);
    const data = Object.entries(byDay)
      .map(([day, vals]) => ({ day, ...vals }))
      .sort((a, b) => String(a.day).localeCompare(String(b.day)));
    return { data, pools };
  }, [poolVolRows]);

  // Price Impact Analysis → scatter data
  const priceImpactData = useMemo(() => {
    if (!priceImpactRows) return [];
    return priceImpactRows.map((r) => ({
      trade_size_usd: Number(r.trade_size_usd ?? 0),
      price_deviation_pct: Number(r.price_deviation_pct ?? 0),
    }));
  }, [priceImpactRows]);

  // Net Buy/Sell Pressure
  const netPressureData = useMemo(() => {
    if (!netPressureRows) return [];
    return netPressureRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        net_flow_usd: Number(r.net_flow_usd ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [netPressureRows]);

  // Average Trade Size (two series: avg + median)
  const avgSizeData = useMemo(() => {
    if (!avgSizeRows) return [];
    return avgSizeRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        avg_trade_size: Number(r.avg_trade_size ?? 0),
        median_trade_size: Number(r.median_trade_size ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [avgSizeRows]);

  // Volume & Liquidity Trend (two series: daily volume + 7-day avg)
  const liqData = useMemo(() => {
    if (!liqRows) return [];
    return liqRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        daily_volume: Number(r.daily_volume ?? 0),
        seven_day_avg_volume: Number(r.seven_day_avg_volume ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [liqRows]);

  // Weekly Volume Trend (two series: weekly volume + 4-week avg)
  const weeklyData = useMemo(() => {
    if (!weeklyRows) return [];
    return weeklyRows
      .map((r) => ({
        week: String(r.week ?? "").slice(0, 10),
        weekly_volume: Number(r.weekly_volume ?? 0),
        four_week_avg: Number(r.four_week_avg ?? 0),
      }))
      .sort((a, b) => a.week.localeCompare(b.week));
  }, [weeklyRows]);

  // ─── Table columns ───

  const topTraderColumns = [
    {
      key: "trader_address",
      label: "Trader",
      render: (v: unknown) => <EtherscanAddress addr={v} />,
    },
    { key: "num_swaps", label: "Swaps", align: "right" as const, format: (v: unknown) => formatNumber(v) },
    { key: "total_volume_usd", label: "Total Volume", align: "right" as const, format: (v: unknown) => formatUsd(v) },
    { key: "buy_volume_usd", label: "Buy Volume", align: "right" as const, format: (v: unknown) => formatUsd(v) },
    { key: "sell_volume_usd", label: "Sell Volume", align: "right" as const, format: (v: unknown) => formatUsd(v) },
  ];

  const largestTradeColumns = [
    { key: "block_time", label: "Time", format: (v: unknown) => String(v).slice(0, 16).replace("T", " ") },
    { key: "direction", label: "Side" },
    { key: "pair", label: "Pair" },
    { key: "nil_amount", label: "NIL Amount", align: "right" as const, format: (v: unknown) => formatNumber(v) },
    { key: "usd_value", label: "USD Value", align: "right" as const, format: (v: unknown) => formatUsd(v) },
    {
      key: "trader",
      label: "Trader",
      render: (v: unknown) => <EtherscanAddress addr={v} />,
    },
  ];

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

  const cohortColumns = [
    { key: "cohort", label: "Cohort", format: (v: unknown) => String(v).slice(0, 7) },
    { key: "cohort_size", label: "Cohort Size", align: "right" as const, format: (v: unknown) => formatNumber(v) },
    { key: "month_number", label: "Month #", align: "right" as const, format: (v: unknown) => formatNumber(v) },
    { key: "active_traders", label: "Active Traders", align: "right" as const, format: (v: unknown) => formatNumber(v) },
    { key: "retention_pct", label: "Retention %", align: "right" as const, format: (v: unknown) => formatPct(v) },
  ];

  // Pool colors for stacked bar chart
  const poolColors = [COLORS.green, COLORS.darkGreen, "#6366f1", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6"];

  return (
    <div className="space-y-4">
      {/* ═══ KPI Summary ═══ */}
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

      {/* ═══ CHARTS SECTION ═══ */}

      {/* Daily Volume by Pool (stacked bar) */}
      <Card title="Daily Volume by Pool">
        {poolVolLoading ? (
          <LoadingChart height={300} />
        ) : poolVolError ? (
          <ErrorState message={poolVolError} onRetry={refetchPoolVol} />
        ) : (
          <NilBarChart
            data={poolVolData.data}
            xKey="day"
            series={poolVolData.pools.map((pool, i) => ({
              dataKey: pool,
              name: pool,
              color: poolColors[i % poolColors.length],
              stackId: "pool",
            }))}
            height={300}
            valuePrefix="$"
          />
        )}
      </Card>

      {/* Cumulative Volume + Daily Volume */}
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
      </div>

      {/* Price Impact Analysis (scatter chart) */}
      <Card title="Price Impact Analysis">
        {priceImpactLoading ? (
          <LoadingChart height={350} />
        ) : priceImpactError ? (
          <ErrorState message={priceImpactError} onRetry={refetchPriceImpact} />
        ) : (
          <NilScatterChart
            data={priceImpactData}
            xKey="trade_size_usd"
            yKey="price_deviation_pct"
            xLabel="Trade Size (USD)"
            yLabel="Price Deviation %"
            xPrefix="$"
            ySuffix="%"
            height={350}
          />
        )}
      </Card>

      {/* Buy vs Sell Volume */}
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

      {/* Daily Unique Traders + New vs Returning Traders */}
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

      {/* Net Buy/Sell Pressure + Average Trade Size */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Net Buy/Sell Pressure">
          {netPressureLoading ? (
            <LoadingChart height={300} />
          ) : netPressureError ? (
            <ErrorState message={netPressureError} onRetry={refetchNetPressure} />
          ) : (
            <NilAreaChart
              data={netPressureData}
              xKey="day"
              yKey="net_flow_usd"
              height={300}
              valuePrefix="$"
            />
          )}
        </Card>

        <Card title="Average Trade Size">
          {avgSizeLoading ? (
            <LoadingChart height={300} />
          ) : avgSizeError ? (
            <ErrorState message={avgSizeError} onRetry={refetchAvgSize} />
          ) : (
            <NilLineChart
              data={avgSizeData}
              xKey="day"
              series={[
                { dataKey: "avg_trade_size", name: "Average", color: COLORS.green },
                { dataKey: "median_trade_size", name: "Median", color: COLORS.darkGreen },
              ]}
              height={300}
              valuePrefix="$"
            />
          )}
        </Card>
      </div>

      {/* Volume & Liquidity Trend + Weekly Volume Trend */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Volume & Liquidity Trend">
          {liqLoading ? (
            <LoadingChart height={300} />
          ) : liqError ? (
            <ErrorState message={liqError} onRetry={refetchLiq} />
          ) : (
            <NilLineChart
              data={liqData}
              xKey="day"
              series={[
                { dataKey: "daily_volume", name: "Daily Volume", color: COLORS.green },
                { dataKey: "seven_day_avg_volume", name: "7-Day Avg Volume", color: COLORS.darkGreen, strokeDasharray: "5 5" },
              ]}
              height={300}
              valuePrefix="$"
            />
          )}
        </Card>

        <Card title="Weekly Volume Trend">
          {weeklyLoading ? (
            <LoadingChart height={300} />
          ) : weeklyError ? (
            <ErrorState message={weeklyError} onRetry={refetchWeekly} />
          ) : (
            <NilBarChart
              data={weeklyData}
              xKey="week"
              series={[
                { dataKey: "weekly_volume", name: "Weekly Volume", color: COLORS.green },
                { dataKey: "four_week_avg", name: "4-Week Avg", color: COLORS.darkGreen },
              ]}
              height={300}
              valuePrefix="$"
            />
          )}
        </Card>
      </div>

      {/* Trade Size Distribution */}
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

      {/* Ethereum Holder Count Over Time + Token Concentration */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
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

        <Card title="Token Concentration (Top Holders)">
          {concLoading ? (
            <LoadingChart height={300} />
          ) : concError ? (
            <ErrorState message={concError} onRetry={refetchConc} />
          ) : (
            <NilBarChart
              data={concentrationData}
              xKey="address"
              series={[{ dataKey: "balance", name: "Balance", color: COLORS.green }]}
              height={300}
              layout="vertical"
            />
          )}
        </Card>
      </div>

      {/* ═══ DATA TABLES ═══ */}

      {/* Top Traders */}
      <Card title="Top Traders">
        {topTraderLoading ? (
          <LoadingChart height={300} />
        ) : topTraderError ? (
          <ErrorState message={topTraderError} onRetry={refetchTopTrader} />
        ) : (
          <DataTable columns={topTraderColumns} data={topTraderRows ?? []} maxRows={25} />
        )}
      </Card>

      {/* Largest Trades */}
      <Card title="Largest Trades (30d)">
        {largestLoading ? (
          <LoadingChart height={300} />
        ) : largestError ? (
          <ErrorState message={largestError} onRetry={refetchLargest} />
        ) : (
          <DataTable columns={largestTradeColumns} data={largestTradeRows ?? []} maxRows={25} />
        )}
      </Card>

      {/* Trader Cohort Retention */}
      <Card title="Trader Cohort Retention">
        {cohortLoading ? (
          <LoadingChart height={300} />
        ) : cohortError ? (
          <ErrorState message={cohortError} onRetry={refetchCohort} />
        ) : (
          <DataTable columns={cohortColumns} data={cohortRows ?? []} maxRows={50} />
        )}
      </Card>

      {/* Trading Activity Heatmap */}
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
