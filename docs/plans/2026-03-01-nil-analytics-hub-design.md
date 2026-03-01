# NIL Analytics Hub — Design

## Overview

A public-facing Next.js web app on Vercel that unifies Nillion (NIL) token analytics from decentralized exchanges (via Dune API) and centralized exchanges (via CoinGecko API) into a single tab-based dashboard. Target audience: Nillion community members and investors.

## Tech Stack

- **Framework:** Next.js 14+ (App Router) on Vercel
- **Charting:** Recharts (React-native, responsive, dark mode)
- **Styling:** Tailwind CSS with Nillion brand palette
- **DEX Data:** Dune Analytics API (existing 19 queries from NIL Dune Dashboard)
- **CEX Data:** CoinGecko REST API (free Demo tier, 30 calls/min)

## NIL Token Context

- **Contract:** `0x7cf9a80db3b29ee8efe3710aadb7b95270572d47` (Ethereum ERC-20)
- **CoinGecko ID:** `nillion`
- **CEX Listings:** Binance, Gate.io, Bitget, MEXC, LBank + others (21 exchanges, 27 markets)
- **DEX:** Uniswap V4 (NIL/USDC, NIL/ETH pairs)

## Architecture

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────┐
│  CoinGecko  │────▶│  Next.js API     │────▶│  React UI   │
│  REST API   │     │  Routes (/api/)  │     │  (Recharts) │
└─────────────┘     │  + ISR caching   │     └─────────────┘
                    │                  │
┌─────────────┐     │                  │
│  Dune API   │────▶│  Cached queries  │
│  (Execute + │     │  (revalidate     │
│   Results)  │     │   every 15min)   │
└─────────────┘     └──────────────────┘
```

### Caching Strategy

| Source | Cache TTL | Rationale |
|--------|-----------|-----------|
| CoinGecko live price | 60 seconds | Near-real-time feel without burning rate limit |
| CoinGecko historical/tickers | 5 minutes | Doesn't change frequently |
| Dune query results | 15 minutes | Dune queries cost credits; data is on-chain (block-level latency anyway) |

### API Keys

Stored as Vercel environment variables, never exposed to client:
- `DUNE_API_KEY`
- `COINGECKO_API_KEY` (optional for free tier, but recommended for higher rate limits)

## Tab Structure

### Persistent Header

Always visible, does not scroll away:
- NIL logo + name
- Live price + 24h % change (green/red)
- Market cap (compact)

### Tab 1: Overview

High-level story of NIL across all markets. The landing tab.

| Widget | Data Source | Chart Type |
|--------|-----------|------------|
| Live Price + 24h Change | CoinGecko `/simple/price` | Counter |
| Market Cap + FDV | CoinGecko `/coins/nillion` | Counter |
| Combined 24h Volume (DEX + CEX) | Both APIs | Counter |
| DEX vs CEX Volume Split | Both APIs | Donut chart |
| Price Chart (7d/30d/90d/All toggle) | CoinGecko `/coins/{id}/market_chart` | Line chart |
| Volume by Exchange (top 5 CEXs + Uniswap) | CoinGecko tickers + Dune | Horizontal bar chart |

### Tab 2: DEX (Powered by Dune)

Existing Dune queries rendered natively with Recharts.

| Widget | Dune Query ID | Chart Type |
|--------|--------------|------------|
| KPI Row: Total Vol, 24h Vol, Total Swaps, Unique Traders | 6760697 | Counters |
| Daily Volume by Pool | 6760724 | Stacked bar |
| Cumulative Volume | 6760725 | Area chart |
| NIL Price Over Time | 6760730 | Line chart |
| Buy vs Sell Volume | 6760734 | Stacked bar |
| Daily Unique Traders | 6760736 | Bar chart |
| New vs Returning Traders | 6761002 | Stacked bar |
| Trade Size Distribution | 6760739 | Bar chart |
| Top Traders | 6760740 | Table |
| Largest Trades | 6760736 | Table |

### Tab 3: CEX

Centralized exchange-specific analytics.

| Widget | Data Source | Chart Type |
|--------|-----------|------------|
| CEX 24h Volume | CoinGecko tickers | Counter |
| Volume by Exchange (all CEXs) | CoinGecko `/coins/{id}/tickers` | Bar chart |
| Volume by Trading Pair (USDT, BTC, etc.) | CoinGecko tickers | Pie chart |
| Exchange Price Comparison (arbitrage spreads) | CoinGecko tickers | Table |
| Bid/Ask Spread by Exchange | CoinGecko tickers | Bar chart |
| CEX Volume Over Time | CoinGecko `/coins/{id}/market_chart` | Area chart |

### Tab 4: Tokenomics

Supply and distribution context.

| Widget | Data Source | Chart Type |
|--------|-----------|------------|
| Circulating Supply / Total Supply | CoinGecko | Counter + progress bar |
| % Circulating | CoinGecko | Donut chart |
| Holder Count Over Time | Dune (6761004) | Line chart |
| Token Concentration (Top holders) | Dune (6761005) | Bar chart |
| Market Cap Over Time | CoinGecko historical | Area chart |

## Visual Design

### Color System (Dark Theme)

| Role | Color | Hex |
|------|-------|-----|
| Background | Near black | `#0A0A0A` |
| Card background | Dark navy | `#1A1A2E` |
| Primary accent | Nillion lime green | `#9DFF20` |
| Secondary accent | Dark green | `#345C00` |
| Primary text | White | `#FFFFFF` |
| Secondary text | Muted gray | `#A0A0A0` |
| Positive/buy | Green | `#9DFF20` |
| Negative/sell | Red | `#FF4D4D` |
| Chart grid | Subtle | `#2A2A2A` |

### Typography

- Font: Inter (Google Fonts)
- KPI counters: large bold numbers
- Labels: smaller, muted color
- Tab headers: medium weight, active tab underlined in `#9DFF20`

### Chart Style

- Dark backgrounds matching card surfaces
- Nillion green for primary series with gradient fills on area charts
- Tooltips: dark background, green border
- Grid lines: subtle `#2A2A2A`

### Responsive Breakpoints

| Breakpoint | Columns | Notes |
|-----------|---------|-------|
| Desktop (>1024px) | 2-3 column grid | Full layout |
| Tablet (768-1024px) | 2 columns | Charts side by side |
| Mobile (<768px) | 1 column | Charts stacked vertically |

## Layout Mockup (Overview Tab)

```
┌─────────────────────────────────────────────────┐
│  🟢 NIL   $0.047  ▼4.1%   MC: $14.7M          │
├──────────┬─────────┬─────────┬─────────────────┤
│ Overview │  DEX    │  CEX    │  Tokenomics     │
├──────────┴─────────┴─────────┴─────────────────┤
│                                                 │
│  ┌─────────┐ ┌─────────┐ ┌─────────────────┐  │
│  │ $0.047  │ │ $14.7M  │ │  $2.3M 24h Vol  │  │
│  │  Price  │ │ Mkt Cap │ │ DEX 42% CEX 58% │  │
│  └─────────┘ └─────────┘ └─────────────────┘  │
│                                                 │
│  ┌─────────────────────────────────────────┐   │
│  │     Price Chart  [7d|30d|90d|All]       │   │
│  │     ~~~~~~~~~~~~~/\~~~~~~               │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  ┌──────────────────┐ ┌────────────────────┐   │
│  │  Volume by       │ │  DEX vs CEX        │   │
│  │  Exchange ████   │ │  Volume Split 🍩   │   │
│  └──────────────────┘ └────────────────────┘   │
│                                                 │
│  Footer: Data from Dune Analytics & CoinGecko  │
└─────────────────────────────────────────────────┘
```

## Project Structure

```
nil-analytics/
├── app/
│   ├── layout.tsx            # Root layout with header
│   ├── page.tsx              # Redirects to /overview or renders tabs
│   ├── api/
│   │   ├── dune/
│   │   │   └── [queryId]/route.ts   # Proxy for Dune query execution + caching
│   │   └── coingecko/
│   │       ├── price/route.ts       # Live price endpoint
│   │       ├── market-chart/route.ts # Historical OHLCV
│   │       └── tickers/route.ts     # Exchange tickers
│   └── components/
│       ├── Header.tsx        # Persistent price header
│       ├── TabNav.tsx        # Tab navigation
│       ├── tabs/
│       │   ├── Overview.tsx
│       │   ├── DexAnalytics.tsx
│       │   ├── CexAnalytics.tsx
│       │   └── Tokenomics.tsx
│       ├── charts/
│       │   ├── PriceChart.tsx
│       │   ├── VolumeBar.tsx
│       │   ├── DonutChart.tsx
│       │   ├── AreaChart.tsx
│       │   └── DataTable.tsx
│       ├── widgets/
│       │   ├── KpiCounter.tsx
│       │   └── ProgressBar.tsx
│       └── ui/
│           ├── Card.tsx
│           └── TimeRangeToggle.tsx
├── lib/
│   ├── dune.ts               # Dune API client + caching
│   ├── coingecko.ts          # CoinGecko API client + caching
│   └── constants.ts          # Query IDs, token address, colors
├── tailwind.config.ts
├── .env.local                # API keys (not committed)
└── package.json
```

## Key Decisions

- **Tab-based navigation** over multi-page: keeps state management simpler, single URL with client-side tab switching, avoids full page reloads between sections.
- **Next.js API routes as proxy**: protects API keys, enables server-side caching, allows combining data from both sources before sending to client.
- **Recharts over Chart.js/D3**: React-native components, good TypeScript support, responsive out of the box, simpler than D3 for standard chart types.
- **ISR for Dune data**: Dune queries are credit-intensive. Revalidating every 15 minutes balances freshness with cost.
- **CoinGecko free tier**: 30 calls/min is sufficient with proper caching. No need for paid plan at this scale.
- **Dark theme only**: Matches Nillion brand, consistent with existing Dune dashboard, preferred by crypto community.

## CoinGecko API Endpoints Used

| Endpoint | Purpose | Cache TTL |
|----------|---------|-----------|
| `GET /simple/price?ids=nillion&vs_currencies=usd&include_24hr_change=true` | Live price + 24h change | 60s |
| `GET /coins/nillion` | Market cap, FDV, supply, ATH/ATL | 5min |
| `GET /coins/nillion/market_chart?vs_currency=usd&days={n}` | Historical price + volume chart | 5min |
| `GET /coins/nillion/tickers` | Per-exchange volume, pairs, spreads | 5min |

## Dune Query IDs (Existing)

All queries from the NIL Dune Dashboard, executed via Dune API:

| Query ID | Name |
|----------|------|
| 6760697 | KPI Summary |
| 6760724 | Daily Volume by Pool |
| 6760725 | Cumulative Volume |
| 6760730 | Price Over Time |
| 6760734 | Buy vs Sell Volume |
| 6760736 | Daily Unique Traders |
| 6760739 | Trade Size Distribution |
| 6760740 | Top Traders / Largest Trades |
| 6761000 | Net Buy/Sell Pressure |
| 6761001 | Average Trade Size |
| 6761002 | New vs Returning Traders |
| 6761003 | Weekly Volume Trend |
| 6761004 | Holder Count Over Time |
| 6761005 | Token Concentration |
| 6761006 | Volume & Liquidity Trend |
| 6761007 | Price Impact Analysis |
| 6761009 | Price Impact (parameterized) |
| 6761010 | Trading Activity Heatmap |

## Success Criteria

1. All 4 tabs render with live data from both APIs
2. Page loads in under 3 seconds (ISR + caching)
3. Responsive on mobile, tablet, and desktop
4. Nillion brand colors consistent throughout
5. Footer credits both Dune Analytics and CoinGecko
6. Deployed on Vercel with custom domain (optional)
