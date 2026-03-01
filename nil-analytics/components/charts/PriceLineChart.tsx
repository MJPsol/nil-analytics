"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { COLORS } from "@/lib/constants";

interface PriceLineChartProps {
  data: { timestamp: number; value: number }[];
  height?: number;
  valuePrefix?: string;
  color?: string;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatValue(v: number, prefix: string): string {
  if (v >= 1_000_000_000) return prefix + (v / 1_000_000_000).toFixed(2) + "B";
  if (v >= 1_000_000) return prefix + (v / 1_000_000).toFixed(2) + "M";
  if (v >= 1_000) return prefix + (v / 1_000).toFixed(2) + "K";
  if (v < 0.01) return prefix + v.toFixed(6);
  return prefix + v.toFixed(2);
}

export default function PriceLineChart({
  data,
  height = 300,
  valuePrefix = "$",
  color = COLORS.green,
}: PriceLineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} />
        <XAxis
          dataKey="timestamp"
          tickFormatter={formatDate}
          tick={{ fontSize: 12, fill: COLORS.muted }}
          stroke={COLORS.grid}
        />
        <YAxis
          tickFormatter={(v: number) => formatValue(v, valuePrefix)}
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
          labelFormatter={(label) =>
            typeof label === "number"
              ? new Date(label).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : String(label)
          }
          formatter={(value) => [
            typeof value === "number" ? formatValue(value, valuePrefix) : "—",
            "Value",
          ]}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: color }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
