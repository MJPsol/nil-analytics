"use client";

import { useState, useMemo } from "react";
import type { TimeRange } from "@/lib/types";
import { COLORS, DUNE_QUERY_IDS } from "@/lib/constants";
import { usePrice, useCoinData, useTickers, useMarketChart, useDuneQuery } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import KpiCounter from "@/components/widgets/KpiCounter";
import PriceLineChart from "@/components/charts/PriceLineChart";
import DonutChart from "@/components/charts/DonutChart";
import NilBarChart from "@/components/charts/NilBarChart";
import TimeRangeToggle from "@/components/ui/TimeRangeToggle";
import LoadingChart from "@/components/ui/LoadingChart";
import ErrorState from "@/components/ui/ErrorState";

export default function Overview() {
  const [range, setRange] = useState<TimeRange>("30");

  const { data: priceData, loading: priceLoading } = usePrice();
  const { data: coinData, loading: coinLoading } = useCoinData();
  const { data: tickers, loading: tickersLoading, error: tickersError, refetch: refetchTickers } = useTickers();
  const { data: chartData, loading: chartLoading, error: chartError, refetch: refetchChart } = useMarketChart(range);
  const { data: duneKpi, loading: duneKpiLoading, error: duneKpiError, refetch: refetchDuneKpi } = useDuneQuery(DUNE_QUERY_IDS.kpiSummary);

  // --- derived values ---

  const cexVolume = useMemo(() => {
    if (!tickers) return 0;
    return tickers.reduce((sum, t) => sum + (t.converted_volume?.usd ?? 0), 0);
  }, [tickers]);

  const dexVolume = useMemo(() => {
    if (!duneKpi || duneKpi.length === 0) return 0;
    return Number(duneKpi[0].volume_24h_usd ?? 0);
  }, [duneKpi]);

  const combinedVolume = cexVolume + dexVolume;

  const volumeDonutData = useMemo(
    () => [
      { name: "DEX", value: dexVolume, color: COLORS.green },
      { name: "CEX", value: cexVolume, color: COLORS.darkGreen },
    ],
    [dexVolume, cexVolume],
  );

  const priceChartData = useMemo(() => {
    if (!chartData?.prices) return [];
    return chartData.prices.map(([t, v]) => ({ timestamp: t, value: v }));
  }, [chartData]);

  const exchangeVolumeData = useMemo(() => {
    if (!tickers) return [];
    const byExchange: Record<string, number> = {};
    for (const t of tickers) {
      const name = t.market?.name ?? "Unknown";
      byExchange[name] = (byExchange[name] ?? 0) + (t.converted_volume?.usd ?? 0);
    }
    return Object.entries(byExchange)
      .map(([exchange, volume]) => ({ exchange, volume }))
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 6);
  }, [tickers]);

  return (
    <div className="space-y-4">
      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCounter
          label="NIL Price"
          value={priceData?.usd ?? null}
          prefix="$"
          change={priceData?.usd_24h_change}
          loading={priceLoading}
        />
        <KpiCounter
          label="Market Cap"
          value={coinData?.market_data?.market_cap?.usd ?? null}
          prefix="$"
          loading={coinLoading}
        />
        <KpiCounter
          label="Combined 24h Volume"
          value={combinedVolume || null}
          prefix="$"
          loading={tickersLoading || duneKpiLoading}
        />
      </div>

      {/* Middle row: Donut + Price Chart */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* DEX vs CEX Volume Split */}
        <Card title="DEX vs CEX Volume (24h)">
          {tickersLoading || duneKpiLoading ? (
            <LoadingChart height={300} />
          ) : tickersError ? (
            <ErrorState message={tickersError} onRetry={refetchTickers} />
          ) : duneKpiError ? (
            <ErrorState message={duneKpiError} onRetry={refetchDuneKpi} />
          ) : (
            <DonutChart data={volumeDonutData} height={300} valuePrefix="$" />
          )}
        </Card>

        {/* Price Chart */}
        <Card title="Price" className="lg:col-span-2">
          <div className="mb-3 flex justify-end">
            <TimeRangeToggle value={range} onChange={setRange} />
          </div>
          {chartLoading ? (
            <LoadingChart height={300} />
          ) : chartError ? (
            <ErrorState message={chartError} onRetry={refetchChart} />
          ) : (
            <PriceLineChart data={priceChartData} height={300} valuePrefix="$" />
          )}
        </Card>
      </div>

      {/* Volume by Exchange */}
      <Card title="Volume by Exchange (24h)">
        {tickersLoading ? (
          <LoadingChart height={350} />
        ) : tickersError ? (
          <ErrorState message={tickersError} onRetry={refetchTickers} />
        ) : (
          <NilBarChart
            data={exchangeVolumeData}
            xKey="exchange"
            series={[{ dataKey: "volume", name: "Volume (USD)", color: COLORS.green }]}
            height={350}
            layout="vertical"
            valuePrefix="$"
          />
        )}
      </Card>
    </div>
  );
}
