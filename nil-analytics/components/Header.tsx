"use client";

import { usePrice } from "@/lib/hooks";

function formatPrice(n: number): string {
  if (n < 0.01) return n.toFixed(6);
  if (n < 1) return n.toFixed(4);
  return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatMarketCap(n: number): string {
  if (n >= 1_000_000_000) return "$" + (n / 1_000_000_000).toFixed(2) + "B";
  if (n >= 1_000_000) return "$" + (n / 1_000_000).toFixed(2) + "M";
  return "$" + n.toLocaleString();
}

export default function Header() {
  const { data: price, loading } = usePrice();

  return (
    <header className="sticky top-0 z-50 border-b border-nil-grid bg-nil-bg/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-nil-green">
            <span className="text-sm font-bold text-black">N</span>
          </div>
          <span className="text-lg font-semibold text-white">NIL Analytics</span>
        </div>

        {/* Live price */}
        <div className="flex items-center gap-4 text-sm">
          {loading ? (
            <div className="h-5 w-24 animate-pulse rounded bg-nil-grid" />
          ) : price ? (
            <>
              <span className="font-medium text-white">
                ${formatPrice(price.usd)}
              </span>
              <span
                className={`font-medium ${
                  price.usd_24h_change >= 0 ? "text-nil-green" : "text-nil-red"
                }`}
              >
                {price.usd_24h_change >= 0 ? "+" : ""}
                {price.usd_24h_change.toFixed(2)}%
              </span>
              <span className="hidden text-nil-muted sm:inline">
                MCap {formatMarketCap(price.usd_market_cap)}
              </span>
            </>
          ) : (
            <span className="text-nil-muted">Price unavailable</span>
          )}
        </div>
      </div>
    </header>
  );
}
