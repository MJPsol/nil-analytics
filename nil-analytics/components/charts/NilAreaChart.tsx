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
import { COLORS } from "@/lib/constants";

interface NilAreaChartProps {
  data: Record<string, unknown>[];
  xKey: string;
  yKey: string;
  height?: number;
  valuePrefix?: string;
  color?: string;
}

function formatTick(v: number, prefix: string): string {
  if (v >= 1_000_000_000) return prefix + (v / 1_000_000_000).toFixed(1) + "B";
  if (v >= 1_000_000) return prefix + (v / 1_000_000).toFixed(1) + "M";
  if (v >= 1_000) return prefix + (v / 1_000).toFixed(1) + "K";
  return prefix + v.toFixed(2);
}

export default function NilAreaChart({
  data,
  xKey,
  yKey,
  height = 300,
  valuePrefix = "",
  color = COLORS.green,
}: NilAreaChartProps) {
  const gradientId = `areaGradient-${yKey}`;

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
