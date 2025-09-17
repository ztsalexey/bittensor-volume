export interface Token {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number;
  max_supply: number;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  roi: any;
  last_updated: string;
}

export interface VolumeData {
  id: string;
  symbol: string;
  name: string;
  volume_24h: number;
  volume_24h_millions: number;
  price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_24h_pct: number;
  timestamp: string;
}

export interface HistoricalData {
  [date: string]: {
    [symbol: string]: VolumeData;
  };
}

export interface Config {
  outputFormat: 'json' | 'csv' | 'both';
  outputDir: string;
  subnets?: string[];
  historyFile: string;
  fetchAll: boolean;
}

export interface MarketChartData {
  prices: [number, number][];
  market_caps: [number, number][];
  total_volumes: [number, number][];
}