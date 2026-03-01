"use client";

import { COLORS } from "@/lib/constants";

interface ProgressBarProps {
  label: string;
  value: number;
  max: number;
  color?: string;
}

export default function ProgressBar({
  label,
  value,
  max,
  color = COLORS.green,
}: ProgressBarProps) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-nil-muted">{label}</span>
        <span className="font-medium text-white">{pct.toFixed(1)}%</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-nil-grid">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
