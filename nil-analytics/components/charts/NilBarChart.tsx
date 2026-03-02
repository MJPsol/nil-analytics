"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { COLORS } from "@/lib/constants";
import { formatTick } from "@/lib/formatters";

interface BarSeries {
  dataKey: string;
  name: string;
  color: string;
  stackId?: string;
}

interface NilBarChartProps {
  data: Record<string, unknown>[];
  xKey: string;
  series: BarSeries[];
  height?: number;
  layout?: "horizontal" | "vertical";
  valuePrefix?: string;
}

export default function NilBarChart({
  data,
  xKey,
  series,
  height = 300,
  layout = "horizontal",
  valuePrefix = "",
}: NilBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout={layout}>
        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} />
        {layout === "horizontal" ? (
          <>
            <XAxis
              dataKey={xKey}
              tick={{ fontSize: 12, fill: COLORS.muted }}
              stroke={COLORS.grid}
            />
            <YAxis
              tickFormatter={(v: number) => formatTick(v, valuePrefix)}
              tick={{ fontSize: 12, fill: COLORS.muted }}
              stroke={COLORS.grid}
              width={70}
            />
          </>
        ) : (
          <>
            <XAxis
              type="number"
              tickFormatter={(v: number) => formatTick(v, valuePrefix)}
              tick={{ fontSize: 12, fill: COLORS.muted }}
              stroke={COLORS.grid}
            />
            <YAxis
              dataKey={xKey}
              type="category"
              tick={{ fontSize: 12, fill: COLORS.muted }}
              stroke={COLORS.grid}
              width={100}
            />
          </>
        )}
        <Tooltip
          contentStyle={{
            backgroundColor: COLORS.card,
            border: `1px solid ${COLORS.green}`,
            borderRadius: 8,
            color: COLORS.white,
          }}
          formatter={(value, name) => [
            typeof value === "number" ? formatTick(value, valuePrefix) : "—",
            String(name),
          ]}
        />
        {series.length > 1 && (
          <Legend
            wrapperStyle={{ color: COLORS.muted, fontSize: 12 }}
          />
        )}
        {series.map((s) => (
          <Bar
            key={s.dataKey}
            dataKey={s.dataKey}
            name={s.name}
            fill={s.color}
            stackId={s.stackId}
            radius={[4, 4, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
