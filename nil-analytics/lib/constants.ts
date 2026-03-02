export const NIL_CONTRACT = "0x7cf9a80db3b29ee8efe3710aadb7b95270572d47";
export const COINGECKO_ID = "nillion";
export const COINGECKO_BASE_URL = "https://api.coingecko.com/api/v3";
export const DUNE_BASE_URL = "https://api.dune.com/api/v1";
export const MEXC_BASE_URL = "https://contract.mexc.com";
export const MEXC_SYMBOL = "NIL_USDT";

export const DUNE_QUERY_IDS = {
  kpiSummary: 6760697,
  cumulativeVolume: 6760724,
  priceOverTime: 6760725,
  buySellVolume: 6760730,
  dailyTraders: 6760734,
  topTraders: 6760736,
  tradeSizeDistribution: 6760739,
  largestTrades: 6760740,
  newVsReturning: 6761002,
  holderCount: 6761004,
  tradingHeatmap: 6761005,
  tokenConcentration: 6764578,
  dailyVolumeByPool: 6765578,
  priceImpact: 6765579,
  netBuySellPressure: 6765581,
  avgTradeSize: 6765583,
  liquidityPoolDepth: 6765584,
  weeklyVolumeTrend: 6765585,
  traderCohortRetention: 6765586,
} as const;

export const CACHE_TTL = {
  livePrice: 60,
  historical: 300,
  tickers: 300,
  dune: 900,
  mexcTicker: 60,
  mexcFunding: 300,
  mexcKline: 300,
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
