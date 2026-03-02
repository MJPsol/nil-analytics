"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useId } from "react";
import { COLORS } from "@/lib/constants";
import { formatTick } from "@/lib/formatters";

function formatXTick(value: unknown): string {
  if (typeof value === "number" && value > 1_000_000_000_000) {
    // millisecond epoch → short date
    return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }
  if (typeof value === "number" && value > 1_000_000_000) {
    // second epoch → short date
    return new Date(value * 1000).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }
  return String(value);
}

interface NilAreaChartProps {
  data: Record<string, unknown>[];
  xKey: string;
  yKey: string;
  height?: number;
  valuePrefix?: string;
  color?: string;
}

export default function NilAreaChart({
  data,
  xKey,
  yKey,
  height = 300,
  valuePrefix = "",
  color = COLORS.green,
}: NilAreaChartProps) {
  const id = useId();
  const gradientId = `areaGradient-${id}`;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} />
        <XAxis
          dataKey={xKey}
          tickFormatter={formatXTick}
          tick={{ fontSize: 12, fill: COLORS.muted }}
          stroke={COLORS.grid}
        />
        <YAxis
          tickFormatter={(v: number) => formatTick(v, valuePrefix)}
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
          labelFormatter={(label) => {
            if (typeof label === "number" && label > 1_000_000_000_000)
              return new Date(label).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
            if (typeof label === "number" && label > 1_000_000_000)
              return new Date(label * 1000).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
            return String(label);
          }}
          formatter={(value) => [
            typeof value === "number" ? formatTick(value, valuePrefix) : "—",
            yKey,
          ]}
        />
        <Area
          type="monotone"
          dataKey={yKey}
          stroke={color}
          strokeWidth={2}
          fill={`url(#${gradientId})`}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
