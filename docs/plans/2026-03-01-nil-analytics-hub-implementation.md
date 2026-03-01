# NIL Analytics Hub Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a tab-based Next.js web app on Vercel that unifies NIL token DEX data (Dune API) and CEX data (CoinGecko API) into a polished public analytics dashboard.

**Architecture:** Next.js App Router with API routes as proxy layer for both Dune and CoinGecko APIs. ISR caching (15min for Dune, 60s-5min for CoinGecko). Recharts for all charts. Tailwind CSS with Nillion dark theme.

**Tech Stack:** Next.js 14+, TypeScript, Tailwind CSS, Recharts, Dune API, CoinGecko API, Vercel

**Design Doc:** `docs/plans/2026-03-01-nil-analytics-hub-design.md`

---

## Task 1: Project Scaffolding

**Files:**
- Create: `nil-analytics/` (entire Next.js project)
- Create: `nil-analytics/.env.local`
- Create: `nil-analytics/.env.example`
- Create: `nil-analytics/.gitignore`

**Step 1: Create Next.js project**

Run:
```bash
cd C:/Users/MJP/Dune
npx create-next-app@latest nil-analytics --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --use-npm
```

Expected: Project created with App Router structure.

**Step 2: Install dependencies**

Run:
```bash
cd C:/Users/MJP/Dune/nil-analytics
npm install recharts
npm install -D @types/node
```

**Step 3: Create environment files**

Create `.env.example`:
```env
DUNE_API_KEY=your_dune_api_key_here
COINGECKO_API_KEY=your_coingecko_api_key_here
```

Create `.env.local` (copy from .env.example, fill in real keys):
```env
DUNE_API_KEY=<real key>
COINGECKO_API_KEY=<real key>
```

Ensure `.gitignore` includes `.env.local`.

**Step 4: Verify project runs**

Run: `npm run dev`
Expected: Next.js dev server starts on http://localhost:3000

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: scaffold Next.js project with Tailwind and Recharts"
```

---

## Task 2: Tailwind Theme & Constants

**Files:**
- Modify: `nil-analytics/tailwind.config.ts`
- Create: `nil-analytics/lib/constants.ts`
- Create: `nil-analytics/lib/types.ts`

**Step 1: Configure Tailwind with Nillion colors**

Modify `tailwind.config.ts` to extend the theme:
```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        nil: {
          green: "#9DFF20",
          darkgreen: "#345C00",
          bg: "#0A0A0A",
          card: "#1A1A2E",
          grid: "#2A2A2A",
          muted: "#A0A0A0",
          red: "#FF4D4D",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
```

**Step 2: Create constants**

Create `lib/constants.ts`:
```typescript
export const NIL_CONTRACT = "0x7cf9a80db3b29ee8efe3710aadb7b95270572d47";
export const COINGECKO_ID = "nillion";
export const COINGECKO_BASE_URL = "https://api.coingecko.com/api/v3";
export const DUNE_BASE_URL = "https://api.dune.com/api/v1";

export const DUNE_QUERY_IDS = {
  kpiSummary: 6760697,
  dailyVolumeByPool: 6760724,
  cumulativeVolume: 6760725,
  priceOverTime: 6760730,
  buySellVolume: 6760734,
  dailyTraders: 6760736,
  tradeSizeDistribution: 6760739,
  topTraders: 6760740,
  netBuySell: 6761000,
  avgTradeSize: 6761001,
  newVsReturning: 6761002,
  weeklyVolume: 6761003,
  holderCount: 6761004,
  tokenConcentration: 6761005,
  volumeLiquidity: 6761006,
  priceImpact: 6761009,
  heatmap: 6761010,
} as const;

export const CACHE_TTL = {
  livePrice: 60,         // 60 seconds
  historical: 300,       // 5 minutes
  tickers: 300,          // 5 minutes
  dune: 900,             // 15 minutes
} as const;

export const COLORS = {
  green: "#9DFF20",
  darkGreen: "#345C00",
  red: "#FF4D4D",
  bg: "#0A0A0A",
  card: "#1A1A2E",
  grid: "#2A2A2A",
  muted: "#A0A0A0",
  white: "#FFFFFF",
} as const;
```

**Step 3: Create shared TypeScript types**

Create `lib/types.ts`:
```typescript
// CoinGecko types
export interface CoinGeckoPrice {
  usd: number;
  usd_24h_change: number;
  usd_24h_vol: number;
  usd_market_cap: number;
}

export interface CoinGeckoCoinData {
  market_data: {
    current_price: { usd: number };
    market_cap: { usd: number };
    fully_diluted_valuation: { usd: number };
    total_volume: { usd: number };
    price_change_percentage_24h: number;
    circulating_supply: number;
    total_supply: number;
    max_supply: number | null;
    ath: { usd: number };
    atl: { usd: number };
  };
}

export interface CoinGeckoTicker {
  base: string;
  target: string;
  market: {
    name: string;
    identifier: string;
  };
  last: number;
  volume: number;
  converted_volume: { usd: number };
  bid_ask_spread_percentage: number;
  trust_score: string;
}

export interface MarketChartData {
  prices: [number, number][];
  market_caps: [number, number][];
  total_volumes: [number, number][];
}

// Dune types
export interface DuneExecutionResult {
  execution_id: string;
  state: string;
  result?: {
    rows: Record<string, unknown>[];
    metadata: {
      column_names: string[];
      column_types: string[];
    };
  };
}

// UI types
export type TimeRange = "7" | "30" | "90" | "365" | "max";

export type TabId = "overview" | "dex" | "cex" | "tokenomics";

export interface KpiData {
  label: string;
  value: number | string;
  prefix?: string;
  suffix?: string;
  change?: number; // percentage
}
```

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: add Tailwind Nillion theme, constants, and TypeScript types"
```

---

## Task 3: API Clients (CoinGecko + Dune)

**Files:**
- Create: `nil-analytics/lib/coingecko.ts`
- Create: `nil-analytics/lib/dune.ts`

**Step 1: Create CoinGecko client**

Create `lib/coingecko.ts`:
```typescript
import { COINGECKO_BASE_URL, COINGECKO_ID, CACHE_TTL } from "./constants";
import type {
  CoinGeckoPrice,
  CoinGeckoCoinData,
  CoinGeckoTicker,
  MarketChartData,
  TimeRange,
} from "./types";

const headers: Record<string, string> = {
  accept: "application/json",
};

// Add API key if available (increases rate limit)
if (process.env.COINGECKO_API_KEY) {
  headers["x-cg-demo-api-key"] = process.env.COINGECKO_API_KEY;
}

// Simple in-memory cache for server-side
const cache = new Map<string, { data: unknown; expiry: number }>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (entry && Date.now() < entry.expiry) return entry.data as T;
  cache.delete(key);
  return null;
}

function setCache(key: string, data: unknown, ttlSeconds: number) {
  cache.set(key, { data, expiry: Date.now() + ttlSeconds * 1000 });
}

export async function getLivePrice(): Promise<CoinGeckoPrice> {
  const cacheKey = "price";
  const cached = getCached<CoinGeckoPrice>(cacheKey);
  if (cached) return cached;

  const url = `${COINGECKO_BASE_URL}/simple/price?ids=${COINGECKO_ID}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`CoinGecko price error: ${res.status}`);
  const json = await res.json();
  const data: CoinGeckoPrice = {
    usd: json[COINGECKO_ID].usd,
    usd_24h_change: json[COINGECKO_ID].usd_24h_change,
    usd_24h_vol: json[COINGECKO_ID].usd_24h_vol,
    usd_market_cap: json[COINGECKO_ID].usd_market_cap,
  };

  setCache(cacheKey, data, CACHE_TTL.livePrice);
  return data;
}

export async function getCoinData(): Promise<CoinGeckoCoinData> {
  const cacheKey = "coindata";
  const cached = getCached<CoinGeckoCoinData>(cacheKey);
  if (cached) return cached;

  const url = `${COINGECKO_BASE_URL}/coins/${COINGECKO_ID}?localization=false&tickers=false&community_data=false&developer_data=false`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`CoinGecko coin data error: ${res.status}`);
  const data = await res.json();

  setCache(cacheKey, data, CACHE_TTL.historical);
  return data;
}

export async function getMarketChart(days: TimeRange): Promise<MarketChartData> {
  const daysParam = days === "max" ? "max" : days;
  const cacheKey = `chart-${daysParam}`;
  const cached = getCached<MarketChartData>(cacheKey);
  if (cached) return cached;

  const url = `${COINGECKO_BASE_URL}/coins/${COINGECKO_ID}/market_chart?vs_currency=usd&days=${daysParam}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`CoinGecko chart error: ${res.status}`);
  const data = await res.json();

  setCache(cacheKey, data, CACHE_TTL.historical);
  return data;
}

export async function getTickers(): Promise<CoinGeckoTicker[]> {
  const cacheKey = "tickers";
  const cached = getCached<CoinGeckoTicker[]>(cacheKey);
  if (cached) return cached;

  const url = `${COINGECKO_BASE_URL}/coins/${COINGECKO_ID}/tickers?include_exchange_logo=false&depth=true`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`CoinGecko tickers error: ${res.status}`);
  const json = await res.json();
  const data: CoinGeckoTicker[] = json.tickers || [];

  setCache(cacheKey, data, CACHE_TTL.tickers);
  return data;
}
```

**Step 2: Create Dune client**

Create `lib/dune.ts`:
```typescript
import { DUNE_BASE_URL, CACHE_TTL } from "./constants";

const cache = new Map<string, { data: unknown; expiry: number }>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (entry && Date.now() < entry.expiry) return entry.data as T;
  cache.delete(key);
  return null;
}

function setCache(key: string, data: unknown, ttlSeconds: number) {
  cache.set(key, { data, expiry: Date.now() + ttlSeconds * 1000 });
}

function getHeaders() {
  return {
    "X-Dune-API-Key": process.env.DUNE_API_KEY || "",
    "Content-Type": "application/json",
  };
}

export async function getLatestResults(queryId: number): Promise<Record<string, unknown>[]> {
  const cacheKey = `dune-${queryId}`;
  const cached = getCached<Record<string, unknown>[]>(cacheKey);
  if (cached) return cached;

  // Try to get latest results first (doesn't cost credits if already executed)
  const url = `${DUNE_BASE_URL}/query/${queryId}/results`;
  const res = await fetch(url, { headers: getHeaders() });

  if (!res.ok) {
    // If no results, execute the query
    return executeAndWait(queryId);
  }

  const json = await res.json();
  const rows = json.result?.rows || [];

  setCache(cacheKey, rows, CACHE_TTL.dune);
  return rows;
}

async function executeAndWait(queryId: number): Promise<Record<string, unknown>[]> {
  // Execute
  const execRes = await fetch(`${DUNE_BASE_URL}/query/${queryId}/execute`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ performance: "medium" }),
  });

  if (!execRes.ok) throw new Error(`Dune execute error: ${execRes.status}`);
  const { execution_id } = await execRes.json();

  // Poll for results (max 60 seconds)
  const maxAttempts = 30;
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise((r) => setTimeout(r, 2000));

    const statusRes = await fetch(
      `${DUNE_BASE_URL}/execution/${execution_id}/results`,
      { headers: getHeaders() }
    );

    if (!statusRes.ok) continue;
    const statusJson = await statusRes.json();

    if (statusJson.state === "QUERY_STATE_COMPLETED") {
      const rows = statusJson.result?.rows || [];
      setCache(`dune-${queryId}`, rows, CACHE_TTL.dune);
      return rows;
    }

    if (statusJson.state === "QUERY_STATE_FAILED") {
      throw new Error(`Dune query ${queryId} failed`);
    }
  }

  throw new Error(`Dune query ${queryId} timed out`);
}
```

**Step 3: Verify TypeScript compiles**

Run: `cd nil-analytics && npx tsc --noEmit`
Expected: No errors

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: add CoinGecko and Dune API clients with caching"
```

---

## Task 4: Next.js API Routes (Proxy Layer)

**Files:**
- Create: `nil-analytics/app/api/coingecko/price/route.ts`
- Create: `nil-analytics/app/api/coingecko/market-chart/route.ts`
- Create: `nil-analytics/app/api/coingecko/tickers/route.ts`
- Create: `nil-analytics/app/api/coingecko/coin/route.ts`
- Create: `nil-analytics/app/api/dune/[queryId]/route.ts`

**Step 1: Create CoinGecko price route**

Create `app/api/coingecko/price/route.ts`:
```typescript
import { NextResponse } from "next/server";
import { getLivePrice } from "@/lib/coingecko";

export const revalidate = 60; // ISR: 60 seconds

export async function GET() {
  try {
    const data = await getLivePrice();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Price API error:", error);
    return NextResponse.json({ error: "Failed to fetch price" }, { status: 500 });
  }
}
```

**Step 2: Create CoinGecko coin data route**

Create `app/api/coingecko/coin/route.ts`:
```typescript
import { NextResponse } from "next/server";
import { getCoinData } from "@/lib/coingecko";

export const revalidate = 300;

export async function GET() {
  try {
    const data = await getCoinData();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Coin data API error:", error);
    return NextResponse.json({ error: "Failed to fetch coin data" }, { status: 500 });
  }
}
```

**Step 3: Create CoinGecko market chart route**

Create `app/api/coingecko/market-chart/route.ts`:
```typescript
import { NextResponse } from "next/server";
import { getMarketChart } from "@/lib/coingecko";
import type { TimeRange } from "@/lib/types";

export const revalidate = 300;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const days = (searchParams.get("days") || "30") as TimeRange;

  try {
    const data = await getMarketChart(days);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Market chart API error:", error);
    return NextResponse.json({ error: "Failed to fetch chart data" }, { status: 500 });
  }
}
```

**Step 4: Create CoinGecko tickers route**

Create `app/api/coingecko/tickers/route.ts`:
```typescript
import { NextResponse } from "next/server";
import { getTickers } from "@/lib/coingecko";

export const revalidate = 300;

export async function GET() {
  try {
    const data = await getTickers();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Tickers API error:", error);
    return NextResponse.json({ error: "Failed to fetch tickers" }, { status: 500 });
  }
}
```

**Step 5: Create Dune query results route**

Create `app/api/dune/[queryId]/route.ts`:
```typescript
import { NextResponse } from "next/server";
import { getLatestResults } from "@/lib/dune";

export const revalidate = 900; // 15 minutes

export async function GET(
  request: Request,
  { params }: { params: { queryId: string } }
) {
  const queryId = parseInt(params.queryId, 10);
  if (isNaN(queryId)) {
    return NextResponse.json({ error: "Invalid query ID" }, { status: 400 });
  }

  try {
    const rows = await getLatestResults(queryId);
    return NextResponse.json({ rows });
  } catch (error) {
    console.error(`Dune query ${queryId} error:`, error);
    return NextResponse.json({ error: "Failed to fetch Dune data" }, { status: 500 });
  }
}
```

**Step 6: Verify dev server starts and API routes respond**

Run: `npm run dev`
Test: `curl http://localhost:3000/api/coingecko/price`
Expected: JSON with `usd`, `usd_24h_change` fields

**Step 7: Commit**

```bash
git add -A
git commit -m "feat: add API proxy routes for CoinGecko and Dune"
```

---

## Task 5: Data-Fetching Hooks

**Files:**
- Create: `nil-analytics/lib/hooks.ts`

**Step 1: Create React hooks for client-side data fetching**

Create `lib/hooks.ts`:
```typescript
"use client";

import { useState, useEffect, useCallback } from "react";
import type {
  CoinGeckoPrice,
  CoinGeckoCoinData,
  CoinGeckoTicker,
  MarketChartData,
  TimeRange,
} from "./types";

function useFetch<T>(url: string, refreshInterval?: number) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    fetchData();
    if (refreshInterval) {
      const interval = setInterval(fetchData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [fetchData, refreshInterval]);

  return { data, loading, error, refetch: fetchData };
}

// Refresh price every 60 seconds
export function usePrice() {
  return useFetch<CoinGeckoPrice>("/api/coingecko/price", 60_000);
}

export function useCoinData() {
  return useFetch<CoinGeckoCoinData>("/api/coingecko/coin");
}

export function useMarketChart(days: TimeRange) {
  return useFetch<MarketChartData>(`/api/coingecko/market-chart?days=${days}`);
}

export function useTickers() {
  return useFetch<CoinGeckoTicker[]>("/api/coingecko/tickers");
}

export function useDuneQuery(queryId: number) {
  return useFetch<{ rows: Record<string, unknown>[] }>(`/api/dune/${queryId}`);
}
```

**Step 2: Commit**

```bash
git add -A
git commit -m "feat: add client-side data fetching hooks"
```

---

## Task 6: UI Foundation (Layout, Header, Tabs)

**Files:**
- Modify: `nil-analytics/app/layout.tsx`
- Modify: `nil-analytics/app/page.tsx`
- Modify: `nil-analytics/app/globals.css`
- Create: `nil-analytics/components/Header.tsx`
- Create: `nil-analytics/components/TabNav.tsx`
- Create: `nil-analytics/components/ui/Card.tsx`
- Create: `nil-analytics/components/widgets/KpiCounter.tsx`

**Step 1: Set up global styles**

Modify `app/globals.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

body {
  background-color: #0A0A0A;
  color: #FFFFFF;
  font-family: 'Inter', system-ui, sans-serif;
}

/* Custom scrollbar for dark theme */
::-webkit-scrollbar {
  width: 8px;
}
::-webkit-scrollbar-track {
  background: #0A0A0A;
}
::-webkit-scrollbar-thumb {
  background: #2A2A2A;
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #3A3A3A;
}
```

**Step 2: Create root layout**

Modify `app/layout.tsx`:
```typescript
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nillion (NIL) Analytics | DEX & CEX Dashboard",
  description:
    "Real-time Nillion (NIL) token analytics across decentralized and centralized exchanges. Volume, price, traders, and tokenomics.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-nil-bg text-white antialiased">
        {children}
      </body>
    </html>
  );
}
```

**Step 3: Create Card component**

Create `components/ui/Card.tsx`:
```typescript
interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export default function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-nil-grid bg-nil-card p-4 ${className}`}
    >
      {children}
    </div>
  );
}
```

**Step 4: Create KpiCounter component**

Create `components/widgets/KpiCounter.tsx`:
```typescript
import Card from "../ui/Card";

interface KpiCounterProps {
  label: string;
  value: string | number;
  prefix?: string;
  suffix?: string;
  change?: number;
  loading?: boolean;
}

function formatNumber(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  if (value < 1 && value > 0) return value.toFixed(4);
  return value.toLocaleString();
}

export default function KpiCounter({
  label,
  value,
  prefix = "",
  suffix = "",
  change,
  loading = false,
}: KpiCounterProps) {
  const displayValue =
    typeof value === "number" ? formatNumber(value) : value;

  return (
    <Card className="flex flex-col items-center justify-center text-center min-h-[100px]">
      {loading ? (
        <div className="h-8 w-24 animate-pulse rounded bg-nil-grid" />
      ) : (
        <>
          <p className="text-2xl font-bold text-white md:text-3xl">
            {prefix}
            {displayValue}
            {suffix}
          </p>
          {change !== undefined && (
            <span
              className={`text-sm font-medium ${
                change >= 0 ? "text-nil-green" : "text-nil-red"
              }`}
            >
              {change >= 0 ? "+" : ""}
              {change.toFixed(2)}%
            </span>
          )}
          <p className="mt-1 text-sm text-nil-muted">{label}</p>
        </>
      )}
    </Card>
  );
}
```

**Step 5: Create Header component**

Create `components/Header.tsx`:
```typescript
"use client";

import { usePrice } from "@/lib/hooks";

export default function Header() {
  const { data: price, loading } = usePrice();

  return (
    <header className="sticky top-0 z-50 border-b border-nil-grid bg-nil-bg/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        {/* Logo + Name */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-nil-green">
            <span className="text-sm font-bold text-nil-bg">N</span>
          </div>
          <span className="text-lg font-semibold">NIL Analytics</span>
        </div>

        {/* Live Price */}
        <div className="flex items-center gap-4">
          {loading || !price ? (
            <div className="h-6 w-32 animate-pulse rounded bg-nil-grid" />
          ) : (
            <>
              <span className="text-lg font-bold">
                ${price.usd < 1 ? price.usd.toFixed(4) : price.usd.toFixed(2)}
              </span>
              <span
                className={`text-sm font-medium ${
                  price.usd_24h_change >= 0
                    ? "text-nil-green"
                    : "text-nil-red"
                }`}
              >
                {price.usd_24h_change >= 0 ? "+" : ""}
                {price.usd_24h_change.toFixed(2)}%
              </span>
              <span className="hidden text-sm text-nil-muted sm:inline">
                MC: $
                {price.usd_market_cap >= 1_000_000
                  ? `${(price.usd_market_cap / 1_000_000).toFixed(1)}M`
                  : price.usd_market_cap.toLocaleString()}
              </span>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
```

**Step 6: Create TabNav component**

Create `components/TabNav.tsx`:
```typescript
"use client";

import type { TabId } from "@/lib/types";

interface TabNavProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "dex", label: "DEX" },
  { id: "cex", label: "CEX" },
  { id: "tokenomics", label: "Tokenomics" },
];

export default function TabNav({ activeTab, onTabChange }: TabNavProps) {
  return (
    <nav className="border-b border-nil-grid">
      <div className="mx-auto flex max-w-7xl gap-0 px-4">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`relative px-5 py-3 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "text-nil-green"
                : "text-nil-muted hover:text-white"
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-nil-green" />
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}
```

**Step 7: Create main page with tab state**

Modify `app/page.tsx`:
```typescript
"use client";

import { useState } from "react";
import Header from "@/components/Header";
import TabNav from "@/components/TabNav";
import Overview from "@/components/tabs/Overview";
import DexAnalytics from "@/components/tabs/DexAnalytics";
import CexAnalytics from "@/components/tabs/CexAnalytics";
import Tokenomics from "@/components/tabs/Tokenomics";
import type { TabId } from "@/lib/types";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  return (
    <>
      <Header />
      <TabNav activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="mx-auto max-w-7xl px-4 py-6">
        {activeTab === "overview" && <Overview />}
        {activeTab === "dex" && <DexAnalytics />}
        {activeTab === "cex" && <CexAnalytics />}
        {activeTab === "tokenomics" && <Tokenomics />}
      </main>
      <footer className="border-t border-nil-grid py-6 text-center text-sm text-nil-muted">
        Data from{" "}
        <a href="https://dune.com" className="text-nil-green hover:underline" target="_blank" rel="noopener noreferrer">
          Dune Analytics
        </a>{" "}
        &{" "}
        <a href="https://coingecko.com" className="text-nil-green hover:underline" target="_blank" rel="noopener noreferrer">
          CoinGecko
        </a>
      </footer>
    </>
  );
}
```

**Step 8: Create placeholder tab components**

Create `components/tabs/Overview.tsx`:
```typescript
export default function Overview() {
  return <div className="text-nil-muted">Overview tab — coming soon</div>;
}
```

Create `components/tabs/DexAnalytics.tsx`:
```typescript
export default function DexAnalytics() {
  return <div className="text-nil-muted">DEX Analytics tab — coming soon</div>;
}
```

Create `components/tabs/CexAnalytics.tsx`:
```typescript
export default function CexAnalytics() {
  return <div className="text-nil-muted">CEX Analytics tab — coming soon</div>;
}
```

Create `components/tabs/Tokenomics.tsx`:
```typescript
export default function Tokenomics() {
  return <div className="text-nil-muted">Tokenomics tab — coming soon</div>;
}
```

**Step 9: Verify dev server renders header + tabs**

Run: `npm run dev`
Expected: Dark page with NIL header (live price), 4 tabs, placeholder content, footer.

**Step 10: Commit**

```bash
git add -A
git commit -m "feat: add layout, header with live price, tab navigation, KPI counter"
```

---

## Task 7: Reusable Chart Components

**Files:**
- Create: `nil-analytics/components/charts/PriceLineChart.tsx`
- Create: `nil-analytics/components/charts/BarChart.tsx`
- Create: `nil-analytics/components/charts/StackedBarChart.tsx`
- Create: `nil-analytics/components/charts/AreaChart.tsx`
- Create: `nil-analytics/components/charts/DonutChart.tsx`
- Create: `nil-analytics/components/charts/DataTable.tsx`
- Create: `nil-analytics/components/ui/TimeRangeToggle.tsx`
- Create: `nil-analytics/components/ui/LoadingChart.tsx`

**Step 1: Create TimeRangeToggle**

Create `components/ui/TimeRangeToggle.tsx`:
```typescript
import type { TimeRange } from "@/lib/types";

interface TimeRangeToggleProps {
  value: TimeRange;
  onChange: (range: TimeRange) => void;
}

const OPTIONS: { value: TimeRange; label: string }[] = [
  { value: "7", label: "7D" },
  { value: "30", label: "30D" },
  { value: "90", label: "90D" },
  { value: "365", label: "1Y" },
  { value: "max", label: "All" },
];

export default function TimeRangeToggle({ value, onChange }: TimeRangeToggleProps) {
  return (
    <div className="flex gap-1 rounded-lg bg-nil-bg p-1">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
            value === opt.value
              ? "bg-nil-green text-nil-bg"
              : "text-nil-muted hover:text-white"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
```

**Step 2: Create LoadingChart placeholder**

Create `components/ui/LoadingChart.tsx`:
```typescript
export default function LoadingChart({ height = 300 }: { height?: number }) {
  return (
    <div
      className="flex items-center justify-center rounded-xl bg-nil-card"
      style={{ height }}
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-nil-grid border-t-nil-green" />
    </div>
  );
}
```

**Step 3: Create PriceLineChart**

Create `components/charts/PriceLineChart.tsx`:
```typescript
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

interface DataPoint {
  timestamp: number;
  value: number;
}

interface PriceLineChartProps {
  data: DataPoint[];
  height?: number;
  valuePrefix?: string;
  color?: string;
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatValue(value: number, prefix: string): string {
  if (value < 0.01) return `${prefix}${value.toFixed(6)}`;
  if (value < 1) return `${prefix}${value.toFixed(4)}`;
  if (value >= 1_000_000) return `${prefix}${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${prefix}${(value / 1_000).toFixed(1)}K`;
  return `${prefix}${value.toFixed(2)}`;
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
          stroke={COLORS.muted}
          fontSize={12}
          tickLine={false}
        />
        <YAxis
          tickFormatter={(v) => formatValue(v, valuePrefix)}
          stroke={COLORS.muted}
          fontSize={12}
          tickLine={false}
          width={70}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: COLORS.card,
            border: `1px solid ${COLORS.green}`,
            borderRadius: 8,
            color: COLORS.white,
          }}
          labelFormatter={formatDate}
          formatter={(value: number) => [formatValue(value, valuePrefix), "Price"]}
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
```

**Step 4: Create NilAreaChart**

Create `components/charts/NilAreaChart.tsx`:
```typescript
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
  formatXAxis?: (value: string) => string;
}

export default function NilAreaChart({
  data,
  xKey,
  yKey,
  height = 300,
  valuePrefix = "$",
  color = COLORS.green,
  formatXAxis,
}: NilAreaChartProps) {
  const defaultFormatX = (value: string) => {
    const d = new Date(value);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id={`gradient-${yKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} />
        <XAxis
          dataKey={xKey}
          tickFormatter={formatXAxis || defaultFormatX}
          stroke={COLORS.muted}
          fontSize={12}
          tickLine={false}
        />
        <YAxis stroke={COLORS.muted} fontSize={12} tickLine={false} width={70} />
        <Tooltip
          contentStyle={{
            backgroundColor: COLORS.card,
            border: `1px solid ${color}`,
            borderRadius: 8,
            color: COLORS.white,
          }}
        />
        <Area
          type="monotone"
          dataKey={yKey}
          stroke={color}
          strokeWidth={2}
          fill={`url(#gradient-${yKey})`}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
```

**Step 5: Create NilBarChart**

Create `components/charts/NilBarChart.tsx`:
```typescript
"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { COLORS } from "@/lib/constants";

interface BarSeries {
  key: string;
  name: string;
  color: string;
  stackId?: string;
}

interface NilBarChartProps {
  data: Record<string, unknown>[];
  xKey: string;
  series: BarSeries[];
  height?: number;
  formatXAxis?: (value: string) => string;
  layout?: "horizontal" | "vertical";
}

export default function NilBarChart({
  data,
  xKey,
  series,
  height = 300,
  formatXAxis,
  layout = "vertical",
}: NilBarChartProps) {
  const defaultFormatX = (value: string) => {
    const d = new Date(value);
    return isNaN(d.getTime())
      ? value
      : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout={layout === "horizontal" ? "vertical" : "horizontal"}>
        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} />
        <XAxis
          dataKey={layout === "horizontal" ? undefined : xKey}
          type={layout === "horizontal" ? "number" : "category"}
          tickFormatter={layout === "horizontal" ? undefined : (formatXAxis || defaultFormatX)}
          stroke={COLORS.muted}
          fontSize={12}
          tickLine={false}
        />
        <YAxis
          dataKey={layout === "horizontal" ? xKey : undefined}
          type={layout === "horizontal" ? "category" : "number"}
          stroke={COLORS.muted}
          fontSize={12}
          tickLine={false}
          width={layout === "horizontal" ? 100 : 60}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: COLORS.card,
            border: `1px solid ${COLORS.green}`,
            borderRadius: 8,
            color: COLORS.white,
          }}
        />
        {series.length > 1 && <Legend />}
        {series.map((s) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.name}
            fill={s.color}
            stackId={s.stackId}
            radius={[2, 2, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
```

**Step 6: Create DonutChart**

Create `components/charts/DonutChart.tsx`:
```typescript
"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { COLORS } from "@/lib/constants";

interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutSlice[];
  height?: number;
}

export default function DonutChart({ data, height = 250 }: DonutChartProps) {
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
        >
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: COLORS.card,
            border: `1px solid ${COLORS.green}`,
            borderRadius: 8,
            color: COLORS.white,
          }}
          formatter={(value: number) => [`$${value.toLocaleString()}`, ""]}
        />
        <Legend
          formatter={(value) => <span style={{ color: COLORS.muted }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
```

**Step 7: Create DataTable**

Create `components/charts/DataTable.tsx`:
```typescript
interface Column {
  key: string;
  label: string;
  format?: (value: unknown) => string;
  align?: "left" | "right" | "center";
}

interface DataTableProps {
  columns: Column[];
  data: Record<string, unknown>[];
  maxRows?: number;
}

export default function DataTable({ columns, data, maxRows = 25 }: DataTableProps) {
  const rows = data.slice(0, maxRows);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-nil-grid">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-3 py-2 font-medium text-nil-muted ${
                  col.align === "right" ? "text-right" : "text-left"
                }`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-nil-grid/50 hover:bg-nil-grid/20">
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-3 py-2 ${
                    col.align === "right" ? "text-right" : "text-left"
                  }`}
                >
                  {col.format
                    ? col.format(row[col.key])
                    : String(row[col.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

**Step 8: Commit**

```bash
git add -A
git commit -m "feat: add reusable chart components (line, area, bar, donut, table)"
```

---

## Task 8: Overview Tab

**Files:**
- Modify: `nil-analytics/components/tabs/Overview.tsx`

**Step 1: Implement Overview tab with all widgets**

Replace `components/tabs/Overview.tsx` with the full implementation using `usePrice`, `useCoinData`, `useMarketChart`, `useTickers`, and `useDuneQuery` hooks. Wire up:
- 3 KPI counters (Price, Market Cap, Combined Volume)
- DEX vs CEX donut chart
- Price chart with time range toggle
- Volume by exchange horizontal bar chart

This is a larger file (~150 lines). Compose it from the existing chart components and hooks. Use a 2-column responsive grid (`grid grid-cols-1 lg:grid-cols-2 gap-4`).

**Step 2: Verify Overview tab renders with live data**

Run: `npm run dev`, click Overview tab.
Expected: KPIs show live price/market cap, price chart renders, exchange volume bar chart shows.

**Step 3: Commit**

```bash
git add -A
git commit -m "feat: implement Overview tab with KPIs, price chart, volume breakdown"
```

---

## Task 9: DEX Analytics Tab

**Files:**
- Modify: `nil-analytics/components/tabs/DexAnalytics.tsx`

**Step 1: Implement DEX tab**

Wire up all 10 Dune queries from the design doc using `useDuneQuery` hook. Each query result gets rendered with the appropriate chart component. Layout: responsive grid with KPI row at top, then 2-column chart grid.

Key query ID mapping from `DUNE_QUERY_IDS`:
- `kpiSummary` → 4 KPI counters
- `dailyVolumeByPool` → Stacked bar
- `cumulativeVolume` → Area chart
- `priceOverTime` → Line chart
- `buySellVolume` → Stacked bar
- `dailyTraders` → Bar chart
- `newVsReturning` → Stacked bar
- `tradeSizeDistribution` → Bar chart
- `topTraders` → DataTable
- (Largest trades from topTraders query or separate)

**Step 2: Verify DEX tab renders Dune data**

Run: `npm run dev`, click DEX tab.
Expected: All charts populate with on-chain data. Note: first load may be slow (~30s) if Dune queries need execution.

**Step 3: Commit**

```bash
git add -A
git commit -m "feat: implement DEX tab with all Dune query visualizations"
```

---

## Task 10: CEX Analytics Tab

**Files:**
- Modify: `nil-analytics/components/tabs/CexAnalytics.tsx`

**Step 1: Implement CEX tab**

Use `useTickers` and `useMarketChart` hooks. Process ticker data to compute:
- CEX 24h total volume (sum of all ticker `converted_volume.usd`)
- Volume by exchange (aggregate tickers by `market.name`)
- Volume by trading pair (aggregate by `target`)
- Exchange price comparison table (last price, spread, trust score per exchange)
- Bid/ask spread bar chart

**Step 2: Verify CEX tab renders**

Run: `npm run dev`, click CEX tab.
Expected: All CEX widgets show data from CoinGecko tickers.

**Step 3: Commit**

```bash
git add -A
git commit -m "feat: implement CEX tab with exchange volume, spreads, pair breakdown"
```

---

## Task 11: Tokenomics Tab

**Files:**
- Modify: `nil-analytics/components/tabs/Tokenomics.tsx`
- Create: `nil-analytics/components/widgets/ProgressBar.tsx`

**Step 1: Create ProgressBar widget**

Create `components/widgets/ProgressBar.tsx`:
```typescript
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
  color = "#9DFF20",
}: ProgressBarProps) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-nil-muted">{label}</span>
        <span className="text-white">{pct.toFixed(1)}%</span>
      </div>
      <div className="h-3 w-full rounded-full bg-nil-grid">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
```

**Step 2: Implement Tokenomics tab**

Use `useCoinData` for supply metrics, `useMarketChart("max")` for market cap history, and `useDuneQuery` for holder count and token concentration. Display:
- Supply counters + progress bar
- Circulating % donut
- Holder count line chart (Dune 6761004)
- Token concentration bar chart (Dune 6761005)
- Market cap over time area chart

**Step 3: Verify Tokenomics tab renders**

Run: `npm run dev`, click Tokenomics tab.
Expected: Supply metrics, holder count chart, concentration chart all render.

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: implement Tokenomics tab with supply, holders, concentration"
```

---

## Task 12: Responsive Polish & Error States

**Files:**
- Modify: various components as needed

**Step 1: Add error state component**

Create `components/ui/ErrorState.tsx`:
```typescript
interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-nil-card p-8 text-center">
      <p className="text-nil-red mb-2">Failed to load data</p>
      <p className="text-sm text-nil-muted mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-lg bg-nil-green px-4 py-2 text-sm font-medium text-nil-bg hover:opacity-90"
        >
          Retry
        </button>
      )}
    </div>
  );
}
```

**Step 2: Add error/loading states to all tab components**

Wrap each tab's data-dependent sections with loading spinners and error fallbacks.

**Step 3: Test responsive at mobile, tablet, desktop**

Run: `npm run dev`, use browser DevTools responsive mode.
- 375px (mobile): single column, charts stack
- 768px (tablet): 2 columns
- 1280px (desktop): full layout

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: add error states, loading skeletons, responsive polish"
```

---

## Task 13: Build Verification & Deploy

**Files:**
- Modify: `nil-analytics/next.config.mjs` (if needed for image domains)

**Step 1: Run production build**

Run:
```bash
cd nil-analytics
npm run build
```

Expected: Build succeeds with no errors. Note any warnings about missing env vars (expected in CI without secrets).

**Step 2: Test production mode locally**

Run: `npm start`
Expected: App runs at http://localhost:3000, all tabs render, API routes work.

**Step 3: Deploy to Vercel**

Run:
```bash
npx vercel --prod
```

Or connect the GitHub repo to Vercel dashboard. Set environment variables:
- `DUNE_API_KEY`
- `COINGECKO_API_KEY`

Expected: Deployed and accessible at `*.vercel.app` URL.

**Step 4: Final commit**

```bash
git add -A
git commit -m "feat: production build verified, ready for Vercel deployment"
```

---

## Summary

| Task | Description | Est. Time |
|------|------------|-----------|
| 1 | Project scaffolding | 5 min |
| 2 | Tailwind theme & constants | 5 min |
| 3 | API clients (CoinGecko + Dune) | 10 min |
| 4 | API proxy routes | 10 min |
| 5 | Data-fetching hooks | 5 min |
| 6 | UI foundation (layout, header, tabs) | 15 min |
| 7 | Reusable chart components | 15 min |
| 8 | Overview tab | 15 min |
| 9 | DEX Analytics tab | 15 min |
| 10 | CEX Analytics tab | 15 min |
| 11 | Tokenomics tab | 10 min |
| 12 | Responsive polish & error states | 10 min |
| 13 | Build verification & deploy | 10 min |
| **Total** | | **~2.5 hours** |
