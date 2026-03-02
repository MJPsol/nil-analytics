"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { COLORS } from "@/lib/constants";
import { formatTick } from "@/lib/formatters";

interface NilScatterChartProps {
  data: Record<string, unknown>[];
  xKey: string;
  yKey: string;
  xLabel?: string;
  yLabel?: string;
  height?: number;
  xPrefix?: string;
  yPrefix?: string;
  ySuffix?: string;
  color?: string;
}

export default function NilScatterChart({
  data,
  xKey,
  yKey,
  xLabel,
  yLabel,
  height = 300,
  xPrefix = "",
  yPrefix = "",
  ySuffix = "",
  color = COLORS.green,
}: NilScatterChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ScatterChart>
        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} />
        <XAxis
          dataKey={xKey}
          type="number"
          name={xLabel || xKey}
          tickFormatter={(v: number) => formatTick(v, xPrefix)}
          tick={{ fontSize: 12, fill: COLORS.muted }}
          stroke={COLORS.grid}
        />
        <YAxis
          dataKey={yKey}
          type="number"
          name={yLabel || yKey}
          tickFormatter={(v: number) => `${yPrefix}${v.toFixed(1)}${ySuffix}`}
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
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          formatter={(value: any, name: any) => {
            const v = Number(value ?? 0);
            if (String(name) === (xLabel || xKey))
              return [formatTick(v, xPrefix), String(name)];
            return [`${yPrefix}${v.toFixed(2)}${ySuffix}`, String(name)];
          }}
          cursor={{ strokeDasharray: "3 3" }}
        />
        <Scatter
          data={data}
          fill={color}
          fillOpacity={0.6}
          r={3}
        />
      </ScatterChart>
    </ResponsiveContainer>
  );
}
