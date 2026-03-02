"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { COLORS } from "@/lib/constants";

interface DonutDataItem {
  name: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutDataItem[];
  height?: number;
  valuePrefix?: string;
}

export default function DonutChart({ data, height = 300, valuePrefix = "" }: DonutChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={2}
          dataKey="value"
          nameKey="name"
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: COLORS.card,
            border: `1px solid ${COLORS.green}`,
            borderRadius: 8,
            color: COLORS.white,
          }}
          formatter={(value) => [
            typeof value === "number"
              ? valuePrefix + value.toLocaleString()
              : "—",
            "",
          ]}
        />
        <Legend
          wrapperStyle={{ color: COLORS.muted, fontSize: 12 }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
