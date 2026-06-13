export interface Candlestick {
  time: string; // ISO string or timestamp
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;

  // SMA Indicators
  sma20?: number;
  sma50?: number;

  // Added requested Indicators
  ema9?: number;
  ema21?: number;
  ema50?: number;
  rsi?: number;
  macdLine?: number;
  signalLine?: number;
  macdHistogram?: number;
  stochRsiK?: number;
  stochRsiD?: number;
  atr?: number;
  adx?: number;
  vwap?: number;

  // Ichimoku
  tenkanSen?: number;
  kijunSen?: number;
  senkouSpanA?: number;
  senkouSpanB?: number;

  // SuperTrend
  superTrend?: number;
  superTrendDirection?: "UP" | "DOWN";

  // Bollinger Bands
  bbUpper?: number;
  bbLower?: number;
}

export interface DerivAccount {
  token: string;
  name: string;
  loginid: string;
  email: string;
  balance: number;
  currency: string;
  isVirtual: boolean; // Virtual (demo) vs Real
  country?: string;
  linkedAt: string;
}

export interface TradeSimulation {
  id: string;
  symbol: string;
  type: "RISE" | "FALL";
  entryPrice: number;
  exitPrice?: number;
  stake: number;
  payout?: number;
  status: "OPEN" | "WON" | "LOST";
  createdAt: string;
  durationSeconds: number;
  expiresAt: string;
}

export interface JournalEntry {
  id: string;
  timestamp: string;
  symbol: string;
  action: "BUY" | "SELL";
  stake: number;
  outcome: "WON" | "LOST" | "PENDING";
  profitPercent: number;
  emotionalState: "CALM" | "GREEDY" | "FOMO" | "ANXIOUS" | "REVENGE_TRADING";
  reasoning: string;
  coachReview?: string;
  tradeGrade?: string;
  mistakesMade?: string;
  improvementPlan?: string;
  source?: "deriv" | "mt5" | "manual";
}

export interface SmartMoneyConcepts {
  orderBlocks: { price: number; type: "BULLISH" | "BEARISH"; size: number; testState: "UNTESTED" | "MITIGATED" }[];
  fvgs: { top: number; bottom: number; type: "BULLISH" | "BEARISH" }[];
  liquiditySweeps: { price: number; type: "HIGH" | "LOW"; time: string }[];
  bos: { price: number; type: "BULLISH" | "BEARISH"; time: string }[];
  choch: { price: number; type: "BULLISH" | "BEARISH"; time: string }[];
  premiumDiscount: "PREMIUM" | "DISCOUNT" | "EQUILIBRIUM";
}

export interface PatternRecognition {
  detectedPattern: "Double Top" | "Double Bottom" | "Head and Shoulders" | "Cup and Handle" | "Ascending Triangle" | "Descending Triangle" | "Wedge" | "Flag" | "Pennant" | "None";
  probability: number;
  expectedMovement: "Bullish" | "Bearish" | "Ranging";
}

export interface SignalStrengthItem {
  name: string;
  strength: number; // 0 to 100
  signal: "BUY" | "SELL" | "NEUTRAL";
}

export interface BacktestResults {
  strategyName: string;
  winRate: number;
  totalTrades: number;
  totalProfit: number;
  profitFactor: number;
  maxDrawdown: number;
  consecutiveWins: number;
  consecutiveLosses: number;
  tradesList: { id: string; time: string; type: "BUY" | "SELL"; entry: number; exit: number; pnl: number; isWin: boolean }[];
}

export interface AiAnalysisResult {
  trendState: "BULLISH" | "BEARISH" | "RANGING";
  trendStrength: string;
  action: "BUY" | "SELL" | "HOLD/WAIT";
  entryPrice: number;
  takeProfit1: number;
  takeProfit2: number;
  stopLoss: number;
  confidence: number;
  technicalSummary: string;
  derivTrapWarning: string;
  supportLevels: number[];
  resistanceLevels: number[];
  detectedPatterns?: PatternRecognition[];
  smcAnalysis?: SmartMoneyConcepts;
  multiTimeframeAnalysis?: {
    m1: "Bullish" | "Bearish" | "Neutral";
    m5: "Bullish" | "Bearish" | "Neutral";
    m15: "Bullish" | "Bearish" | "Neutral";
    h1: "Bullish" | "Bearish" | "Neutral";
    h4: "Bullish" | "Bearish" | "Neutral";
  };
}

export interface DerivSymbolGroup {
  category: string;
  symbols: {
    symbol: string;
    displayName: string;
    contractSize: number;
    pipSize: number;
    description: string;
  }[];
}

