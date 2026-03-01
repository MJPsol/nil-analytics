"use client";

import Card from "@/components/ui/Card";

interface KpiCounterProps {
  label: string;
  value: number | string | null;
  prefix?: string;
  suffix?: string;
  change?: number;
  loading?: boolean;
  className?: string;
}

function formatLargeNumber(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return (value / 1_000_000_000).toFixed(2) + "B";
  if (abs >= 1_000_000) return (value / 1_000_000).toFixed(2) + "M";
  if (abs >= 1_000) return (value / 1_000).toFixed(2) + "K";
  if (Number.isInteger(value)) return value.toLocaleString();
  return value.toFixed(2);
}

export default function KpiCounter({
  label,
  value,
  prefix = "",
  suffix = "",
  change,
  loading = false,
  className = "",
}: KpiCounterProps) {
  if (loading) {
    return (
      <Card className={className}>
        <p className="mb-1 text-sm text-nil-muted">{label}</p>
        <div className="h-8 w-32 animate-pulse rounded bg-nil-grid" />
        <div className="mt-2 h-4 w-16 animate-pulse rounded bg-nil-grid" />
      </Card>
    );
  }

  const displayValue =
    value === null || value === undefined
      ? "—"
      : typeof value === "number"
        ? formatLargeNumber(value)
        : value;

  return (
    <Card className={className}>
      <p className="mb-1 text-sm text-nil-muted">{label}</p>
      <p className="text-2xl font-semibold text-white">
        {prefix}
        {displayValue}
        {suffix && <span className="ml-1 text-base text-nil-muted">{suffix}</span>}
      </p>
      {change !== undefined && (
        <p
          className={`mt-1 text-sm font-medium ${
            change >= 0 ? "text-nil-green" : "text-nil-red"
          }`}
        >
          {change >= 0 ? "+" : ""}
          {change.toFixed(2)}%
        </p>
      )}
    </Card>
  );
}
