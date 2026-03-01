"use client";

import { useMemo } from "react";
import { COLORS, DUNE_QUERY_IDS } from "@/lib/constants";
import { useCoinData, useMarketChart, useDuneQuery } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import KpiCounter from "@/components/widgets/KpiCounter";
import ProgressBar from "@/components/widgets/ProgressBar";
import DonutChart from "@/components/charts/DonutChart";
import NilAreaChart from "@/components/charts/NilAreaChart";
import NilBarChart from "@/components/charts/NilBarChart";
import LoadingChart from "@/components/ui/LoadingChart";
import ErrorState from "@/components/ui/ErrorState";

function truncateAddress(addr: unknown): string {
  const s = String(addr ?? "");
  if (s.length <= 10) return s;
  return s.slice(0, 6) + "..." + s.slice(-4);
}

export default function Tokenomics() {
  const { data: coinData, loading: coinLoading, error: coinError, refetch: refetchCoin } = useCoinData();
  const { data: mcapChart, loading: mcapLoading, error: mcapError, refetch: refetchMcap } = useMarketChart("max");
  const { data: holderRows, loading: holderLoading, error: holderError, refetch: refetchHolder } = useDuneQuery(DUNE_QUERY_IDS.holderCount);
  const { data: concRows, loading: concLoading, error: concError, refetch: refetchConc } = useDuneQuery(DUNE_QUERY_IDS.tokenConcentration);

  const circulating = coinData?.market_data?.circulating_supply ?? 0;
  const total = coinData?.market_data?.total_supply ?? 0;
  const circulatingPct = total > 0 ? (circulating / total) * 100 : 0;

  // Supply donut data
  const supplyDonut = useMemo(
    () => [
      { name: "Circulating", value: circulating, color: COLORS.green },
      { name: "Locked / Unvested", value: Math.max(total - circulating, 0), color: COLORS.darkGreen },
    ],
    [circulating, total],
  );

  // Holder count over time
  const holderData = useMemo(() => {
    if (!holderRows) return [];
    return holderRows
      .map((r) => ({
        day: String(r.day ?? "").slice(0, 10),
        holder_count: Number(r.holder_count ?? 0),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [holderRows]);

  // Token concentration (top holders)
  const concentrationData = useMemo(() => {
    if (!concRows) return [];
    return concRows.map((r) => ({
      address: truncateAddress(r.address),
      balance: Number(r.balance ?? 0),
    }));
  }, [concRows]);

  // Market cap over time
  const mcapData = useMemo(() => {
    if (!mcapChart?.market_caps) return [];
    return mcapChart.market_caps.map(([t, v]) => ({ timestamp: t, market_cap: v }));
  }, [mcapChart]);

  return (
    <div className="space-y-4">
      {/* Supply KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <KpiCounter
          label="Circulating Supply"
          value={circulating || null}
          suffix="NIL"
          loading={coinLoading}
        />
        <KpiCounter
          label="Total Supply"
          value={total || null}
          suffix="NIL"
          loading={coinLoading}
        />
      </div>

      {/* % Circulating: progress bar + donut */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Supply Breakdown">
          {coinLoading ? (
            <LoadingChart height={200} />
          ) : coinError ? (
            <ErrorState message={coinError} onRetry={refetchCoin} />
          ) : (
            <div className="space-y-6 py-4">
              <ProgressBar label="% Circulating" value={circulating} max={total} />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-nil-muted">Circulating</p>
                  <p className="font-medium text-white">
                    {circulating.toLocaleString()} NIL
                  </p>
                </div>
                <div>
                  <p className="text-nil-muted">Locked / Unvested</p>
                  <p className="font-medium text-white">
                    {Math.max(total - circulating, 0).toLocaleString()} NIL
                  </p>
                </div>
              </div>
            </div>
          )}
        </Card>

        <Card title={`Supply Distribution (${circulatingPct.toFixed(1)}% Circulating)`}>
          {coinLoading ? (
            <LoadingChart height={250} />
          ) : coinError ? (
            <ErrorState message={coinError} onRetry={refetchCoin} />
          ) : (
            <DonutChart data={supplyDonut} height={250} />
          )}
        </Card>
      </div>

      {/* Holder Count Over Time */}
      <Card title="Holder Count Over Time">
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

      {/* Token Concentration + Market Cap */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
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

        <Card title="Market Cap Over Time">
          {mcapLoading ? (
            <LoadingChart height={350} />
          ) : mcapError ? (
            <ErrorState message={mcapError} onRetry={refetchMcap} />
          ) : (
            <NilAreaChart
              data={mcapData}
              xKey="timestamp"
              yKey="market_cap"
              height={350}
              valuePrefix="$"
            />
          )}
        </Card>
      </div>
    </div>
  );
}
