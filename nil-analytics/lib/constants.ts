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
  livePrice: 60,
  historical: 300,
  tickers: 300,
  dune: 900,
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
