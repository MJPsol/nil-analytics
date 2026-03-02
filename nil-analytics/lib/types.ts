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

// MEXC Contract API types
export interface MexcTicker {
  symbol: string;
  lastPrice: number;
  bid1: number;
  ask1: number;
  volume24: number;
  amount24: number;
  holdVol: number;
  lower24Price: number;
  high24Price: number;
  riseFallRate: number;
  riseFallValue: number;
  indexPrice: number;
  fairPrice: number;
  fundingRate: number;
  maxBidPrice: number;
  minAskPrice: number;
  timestamp: number;
  riseFallRates: Record<string, number>;
}

export interface MexcFundingRate {
  symbol: string;
  fundingRate: number;
  settleTime: number;
  collectCycle: number;
}

export interface MexcFundingHistoryResponse {
  pageSize: number;
  totalCount: number;
  totalPage: number;
  currentPage: number;
  resultList: MexcFundingRate[];
}

export interface MexcKlineData {
  time: number[];
  open: number[];
  close: number[];
  high: number[];
  low: number[];
  vol: number[];
  amount: number[];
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
  change?: number;
}
