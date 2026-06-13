import { DerivSymbolGroup } from "../types";

export const DERIV_SYMBOLS: DerivSymbolGroup[] = [
  {
    category: "Synthetic Indices (Volatility)",
    symbols: [
      {
        symbol: "R_10",
        displayName: "Volatility 10 Index",
        contractSize: 1,
        pipSize: 0.001,
        description: "Constant volatility index with 10% volatility characteristics.",
      },
      {
        symbol: "R_25",
        displayName: "Volatility 25 Index",
        contractSize: 1,
        pipSize: 0.001,
        description: "Constant volatility index with 25% volatility characteristics.",
      },
      {
        symbol: "R_50",
        displayName: "Volatility 50 Index",
        contractSize: 1,
        pipSize: 0.0001,
        description: "Constant volatility index with 50% volatility characteristics.",
      },
      {
        symbol: "R_75",
        displayName: "Volatility 75 Index",
        contractSize: 1,
        pipSize: 0.0001,
        description: "The legendary, highly liquid Volatility 75 Index (strong major trends).",
      },
      {
        symbol: "1HZ75V",
        displayName: "Volatility 75 (1s) Index",
        contractSize: 1,
        pipSize: 0.0001,
        description: "Volatility 75 Index updated with one-second intervals.",
      },
      {
        symbol: "R_100",
        displayName: "Volatility 100 Index",
        contractSize: 1,
        pipSize: 0.01,
        description: "Maximum 100% volatility index with extreme price swings.",
      },
    ],
  },
  {
    category: "Synthetic Indices (Boom/Crash)",
    symbols: [
      {
        symbol: "BOOM500",
        displayName: "Boom 500 Index",
        contractSize: 1,
        pipSize: 0.0001,
        description: "Buy to catch rapid spike ups. Sells drift continuously down.",
      },
      {
        symbol: "BOOM1000",
        displayName: "Boom 1000 Index",
        contractSize: 1,
        pipSize: 0.001,
        description: "Highly popular. Spikes occur on average every 1000 ticks.",
      },
      {
        symbol: "CRASH500",
        displayName: "Crash 500 Index",
        contractSize: 1,
        pipSize: 0.0001,
        description: "Sell or wait for a sudden spike down. Buys climb slowly up.",
      },
      {
        symbol: "CRASH1000",
        displayName: "Crash 1000 Index",
        contractSize: 1,
        pipSize: 0.001,
        description: "Major crashes down. Ideal for sell-stop setups.",
      },
    ],
  },
  {
    category: "Synthetic Indices (Step & Jump)",
    symbols: [
      {
        symbol: "STPF",
        displayName: "Step Index",
        contractSize: 1,
        pipSize: 0.1,
        description: "Moves up or down in fixed step sizes of 0.1 with high probability.",
      },
    ],
  },
  {
    category: "Major Forex Pairs",
    symbols: [
      {
        symbol: "frxEURUSD",
        displayName: "EUR/USD",
        contractSize: 100000,
        pipSize: 0.00001,
        description: "Euro vs United States Dollar.",
      },
      {
        symbol: "frxGBPUSD",
        displayName: "GBP/USD",
        contractSize: 100000,
        pipSize: 0.00001,
        description: "Great Britain Pound vs United States Dollar.",
      },
      {
        symbol: "frxUSDJPY",
        displayName: "USD/JPY",
        contractSize: 100000,
        pipSize: 0.001,
        description: "United States Dollar vs Japanese Yen.",
      },
    ],
  },
];
