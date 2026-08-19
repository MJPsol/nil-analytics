"use client";

import { useMemo } from "react";
import { COLORS } from "@/lib/constants";
import { useMexcTicker, useMexcFundingHistory, useMexcKline } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import KpiCounter from "@/components/widgets/KpiCounter";
import NilAreaChart from "@/components/charts/NilAreaChart";
import NilLineChart from "@/components/charts/NilLineChart";
import DataTable from "@/components/charts/DataTable";
import LoadingChart from "@/components/ui/LoadingChart";
import ErrorState from "@/components/ui/ErrorState";

export default function CexPerps() {
  const { data: ticker, loading: tickerLoading } = useMexcTicker();
  const {
    data: fundingRows,
    loading: fundingLoading,
    error: fundingError,
    refetch: refetchFunding,
  } = useMexcFundingHistory();
  const {
    data: klineRaw,
    loading: klineLoading,
    error: klineError,
    refetch: refetchKline,
  } = useMexcKline();

  // Funding rate chart data — reverse so oldest first
  const fundingChartData = useMemo(() => {
    if (!fundingRows) return [];
    return [...fundingRows]
      .reverse()
      .map((r) => ({
        time: new Date(r.settleTime).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          hour: "2-digit",
        }),
        funding_rate: r.fundingRate * 100,
      }));
  }, [fundingRows]);

  // Kline → line chart data
  const priceChartData = useMemo(() => {
    if (!klineRaw?.time?.length) return [];
    return klineRaw.time.map((t, i) => ({
      time: new Date(t * 1000).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
      }),
      close: klineRaw.close[i],
      volume: klineRaw.vol[i],
    }));
  }, [klineRaw]);

  // Funding rate table columns
  const fundingColumns = [
    {
      key: "settleTime",
      label: "Settlement Time",
      format: (v: unknown) =>
        new Date(Number(v)).toLocaleString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
    },
    {
      key: "fundingRate",
      label: "Funding Rate",
      align: "right" as const,
      format: (v: unknown) => {
        const n = Number(v) * 100;
        return n >= 0 ? `+${n.toFixed(4)}%` : `${n.toFixed(4)}%`;
      },
    },
    {
      key: "collectCycle",
      label: "Cycle (hrs)",
      align: "right" as const,
      format: (v: unknown) => `${Number(v)}h`,
    },
  ];

  return (
    <div className="space-y-4">
      {/* KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCounter
          label="Perp Price"
          value={ticker ? ticker.lastPrice : null}
          prefix="$"
          loading={tickerLoading}
        />
        <KpiCounter
          label="24h Volume"
          value={ticker ? ticker.amount24 : null}
          prefix="$"
          loading={tickerLoading}
        />
        <KpiCounter
          label="Open Interest"
          value={ticker ? ticker.holdVol : null}
          loading={tickerLoading}
          suffix=" contracts"
        />
        <KpiCounter
          label="Funding Rate"
          value={ticker ? ticker.fundingRate * 100 : null}
          suffix="%"
          loading={tickerLoading}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Funding Rate History">
          {fundingLoading ? (
            <LoadingChart height={300} />
          ) : fundingError ? (
            <ErrorState message={fundingError} onRetry={refetchFunding} />
          ) : (
            <NilAreaChart
              data={fundingChartData}
              xKey="time"
              yKey="funding_rate"
              height={300}
            />
          )}
        </Card>

        <Card title="Perp Price (7d Hourly)">
          {klineLoading ? (
            <LoadingChart height={300} />
          ) : klineError ? (
            <ErrorState message={klineError} onRetry={refetchKline} />
          ) : (
            <NilLineChart
              data={priceChartData}
              xKey="time"
              series={[
                { dataKey: "close", name: "Close Price", color: COLORS.green },
              ]}
              height={300}
              valuePrefix="$"
            />
          )}
        </Card>
      </div>

      {/* Funding Rate Table */}
      <Card title="Funding Rate Snapshots">
        {fundingLoading ? (
          <LoadingChart height={300} />
        ) : fundingError ? (
          <ErrorState message={fundingError} onRetry={refetchFunding} />
        ) : (
          <DataTable
            columns={fundingColumns}
            data={(fundingRows ?? []) as unknown as Record<string, unknown>[]}
            maxRows={30}
          />
        )}
      </Card>
    </div>
  );
}
