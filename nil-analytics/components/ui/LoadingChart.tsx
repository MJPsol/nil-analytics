interface LoadingChartProps {
  height?: number;
}

export default function LoadingChart({ height = 300 }: LoadingChartProps) {
  return (
    <div
      className="flex items-center justify-center rounded-xl border border-nil-grid bg-nil-card"
      style={{ height }}
    >
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-nil-grid border-t-nil-green" />
        <span className="text-sm text-nil-muted">Loading chart...</span>
      </div>
    </div>
  );
}
