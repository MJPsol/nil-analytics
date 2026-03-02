# CEX Spot + Perpetual Futures Design

## Problem

The CEX page currently shows only spot market data from CoinGecko. NIL perpetual futures trade actively on several exchanges (MEXC, Phemex, etc.) but this data isn't captured or displayed. Users need both spot and perp views for complete CEX analysis.

## Data Sources

**Spot**: CoinGecko `/coins/nillion/tickers` (existing, unchanged).

**Perps**: MEXC Contract API v1 (free, no auth required).
- Base URL: `https://contract.mexc.com`
- Ticker: `GET /api/v1/contract/ticker?symbol=NIL_USDT` — price, OI, funding rate, 24h volume, high/low
- Funding rate: `GET /api/v1/contract/funding_rate/NIL_USDT` — current rate
- Funding history: `GET /api/v1/contract/funding_rate/history?symbol=NIL_USDT&page_num=1&page_size=100` — historical rates
- Kline: `GET /api/v1/contract/kline/NIL_USDT?interval=Hour1` — OHLCV candlestick data

CoinGecko's API does not return NIL derivatives data. CoinGlass tracks NIL perps but requires a paid plan ($29+/mo). MEXC's public API is free and provides the essential metrics.

## Layout

The CEX tab gains an internal **Spot / Perps** toggle (sub-tabs).

### Sub-tab: Spot (existing, unchanged)
- CEX 24h Volume KPI
- Volume by Exchange (bar) / Volume by Trading Pair (donut)
- Avg Bid/Ask Spread (bar) / CEX Volume Over Time (area)
- Exchange Price Comparison (table)

### Sub-tab: Perps (new)
- **KPI row** (4 counters): Perp Price, 24h Volume, Open Interest, Current Funding Rate
- **Funding Rate History** (area chart, last 30+ snapshots)
- **Perp Price Chart** (line chart from hourly kline data)
- **Funding Rate History** (data table with timestamps)

## New Files
- `app/api/mexc/ticker/route.ts` — proxy for MEXC ticker endpoint, 60s cache
- `app/api/mexc/funding-history/route.ts` — proxy for funding rate history, 300s cache
- `app/api/mexc/kline/route.ts` — proxy for kline data, 300s cache
- `lib/mexc.ts` — MEXC fetch helper with retry logic and caching
- `components/tabs/CexPerps.tsx` — perps sub-tab component

## Modified Files
- `components/tabs/CexAnalytics.tsx` — wrap in sub-tab container, add Spot/Perps toggle
- `lib/hooks.ts` — add `useMexcTicker()`, `useMexcFundingHistory()`, `useMexcKline()` hooks
- `lib/types.ts` — add MexcTicker, MexcFundingRate, MexcKline interfaces
- `lib/constants.ts` — add MEXC_BASE_URL and MEXC cache TTLs

## Key Decisions
- **MEXC over CoinGlass**: free, no auth, covers essential perp metrics. Can upgrade to CoinGlass later for cross-exchange aggregation.
- **Sub-tabs over sections**: keeps the page focused; user explicitly chooses spot vs perps view.
- **Server-side proxy**: all MEXC calls go through Next.js API routes to avoid CORS and hide implementation details.
- **No auth needed**: MEXC public endpoints don't require API keys.

## Future Enhancements
- CoinGlass integration for cross-exchange OI, liquidations, long/short ratios
- Additional exchange APIs (Bybit, Bitget) for multi-exchange perp view
- WebSocket integration for real-time funding rate updates
