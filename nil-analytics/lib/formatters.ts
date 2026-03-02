// ---------------------------------------------------------------------------
// Shared formatting utilities
// ---------------------------------------------------------------------------

/** Format a number as a compact USD string: $1.23M, $456.78K, $12.34 */
export function formatUsd(v: unknown): string {
  const n = Number(v);
  if (isNaN(n)) return "--";
  if (n >= 1_000_000_000) return "$" + (n / 1_000_000_000).toFixed(2) + "B";
  if (n >= 1_000_000) return "$" + (n / 1_000_000).toFixed(2) + "M";
  if (n >= 1_000) return "$" + (n / 1_000).toFixed(2) + "K";
  return "$" + n.toFixed(2);
}

/** Format a price with adaptive decimal places. */
export function formatPrice(n: number): string {
  if (n < 0.01) return n.toFixed(6);
  if (n < 1) return n.toFixed(4);
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Format a market cap value: $1.23B, $456.78M */
export function formatMarketCap(n: number): string {
  if (n >= 1_000_000_000) return "$" + (n / 1_000_000_000).toFixed(2) + "B";
  if (n >= 1_000_000) return "$" + (n / 1_000_000).toFixed(2) + "M";
  return "$" + n.toLocaleString();
}

/** Compact axis tick format: $1.2M, 456.7K, etc. */
export function formatTick(v: number, prefix: string): string {
  if (v >= 1_000_000_000) return prefix + (v / 1_000_000_000).toFixed(1) + "B";
  if (v >= 1_000_000) return prefix + (v / 1_000_000).toFixed(1) + "M";
  if (v >= 1_000) return prefix + (v / 1_000).toFixed(1) + "K";
  return prefix + v.toFixed(2);
}

/** Format a number with locale separators. */
export function formatNumber(v: unknown): string {
  const n = Number(v);
  if (isNaN(n)) return "--";
  return n.toLocaleString();
}

/** Format a percentage: 0.123% */
export function formatPct(v: unknown): string {
  const n = Number(v);
  if (isNaN(n)) return "--";
  return n.toFixed(3) + "%";
}

/** Truncate a hex address for display: 0xAbCd...1234 */
export function truncateAddress(addr: unknown): string {
  const s = String(addr ?? "");
  if (s.length <= 10) return s;
  return s.slice(0, 6) + "..." + s.slice(-4);
}

/** Format a chart value with prefix and adaptive decimals. */
export function formatChartValue(v: number, prefix: string): string {
  if (v >= 1_000_000_000) return prefix + (v / 1_000_000_000).toFixed(2) + "B";
  if (v >= 1_000_000) return prefix + (v / 1_000_000).toFixed(2) + "M";
  if (v >= 1_000) return prefix + (v / 1_000).toFixed(2) + "K";
  if (v < 0.01 && v > 0) return prefix + v.toFixed(6);
  return prefix + v.toFixed(2);
}
