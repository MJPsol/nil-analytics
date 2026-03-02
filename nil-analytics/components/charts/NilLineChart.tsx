"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { COLORS } from "@/lib/constants";
import { formatTick } from "@/lib/formatters";

interface LineSeries {
  dataKey: string;
  name: string;
  color: string;
  strokeDasharray?: string;
}

interface NilLineChartProps {
  data: Record<string, unknown>[];
  xKey: string;
  series: LineSeries[];
  height?: number;
  valuePrefix?: string;
  valueSuffix?: string;
}

export default function NilLineChart({
  data,
  xKey,
  series,
  height = 300,
  valuePrefix = "",
  valueSuffix = "",
}: NilLineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} />
        <XAxis
          dataKey={xKey}
          tick={{ fontSize: 12, fill: COLORS.muted }}
          stroke={COLORS.grid}
        />
        <YAxis
          tickFormatter={(v: number) => formatTick(v, valuePrefix) + valueSuffix}
          tick={{ fontSize: 12, fill: COLORS.muted }}
          stroke={COLORS.grid}
          width={70}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: COLORS.card,
            border: `1px solid ${COLORS.green}`,
            borderRadius: 8,
            color: COLORS.white,
          }}
          formatter={(value, name) => [
            typeof value === "number"
              ? formatTick(value, valuePrefix) + valueSuffix
              : "—",
            String(name),
          ]}
        />
        {series.length > 1 && (
          <Legend
            wrapperStyle={{ color: COLORS.muted, fontSize: 12 }}
          />
        )}
        {series.map((s) => (
          <Line
            key={s.dataKey}
            type="monotone"
            dataKey={s.dataKey}
            name={s.name}
            stroke={s.color}
            strokeWidth={2}
            strokeDasharray={s.strokeDasharray}
            dot={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
