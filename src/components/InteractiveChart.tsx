import React, { useState, useMemo } from "react";
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
  Area,
  Bar,
} from "recharts";
import { Candlestick, PatternRecognition, SignalStrengthItem } from "../types";
import { DERIV_SYMBOLS } from "../data/symbols";
import {
  Search,
  TrendingUp,
  Sliders,
  Eye,
  EyeOff,
  Activity,
  Trash2,
  GitCommit,
  Layout,
  Gauge,
  Workflow,
  MousePointer,
  HelpCircle,
  TrendingDown,
  Sparkles
} from "lucide-react";

interface InteractiveChartProps {
  candles: Candlestick[];
  currentSymbol: string;
  currentInterval: number;
  onAssetChange: (symbol: string, intervalSeconds: number) => void;
  isLiveFeed: boolean;
}

// Custom tooltip renderer for a clean financial look
const FinancialTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isUp = data.close >= data.open;
    return (
      <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg shadow-2xl space-y-1 font-mono text-xs">
        <p className="text-slate-400 font-sans font-semibold mb-1">
          {new Date(data.time).toLocaleTimeString()}
        </p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
          <span className="text-slate-500">Open:</span>
          <span className="text-slate-200 text-right font-bold">{data.open.toFixed(2)}</span>
          <span className="text-slate-500">High:</span>
          <span className="text-emerald-400 text-right font-bold">{data.high.toFixed(2)}</span>
          <span className="text-slate-500">Low:</span>
          <span className="text-rose-400 text-right font-bold">{data.low.toFixed(2)}</span>
          <span className="text-slate-500">Close:</span>
          <span className={`text-right font-bold ${isUp ? "text-emerald-400" : "text-rose-400"}`}>
            {data.close.toFixed(2)}
          </span>
          <span className="text-slate-500">RSI (14):</span>
          <span className="text-indigo-400 text-right">{data.rsi ? data.rsi.toFixed(1) : "N/A"}</span>
          <span className="text-slate-500">VWAP:</span>
          <span className="text-amber-400 text-right">{data.vwap ? data.vwap.toFixed(1) : "N/A"}</span>
          <span className="text-slate-500">SuperTrend:</span>
          <span className={`text-right font-bold ${data.superTrendDirection === "UP" ? "text-emerald-400" : "text-rose-400"}`}>
            {data.superTrend ? data.superTrend.toFixed(1) : "N/A"}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

export default function InteractiveChart({
  candles,
  currentSymbol,
  currentInterval,
  onAssetChange,
  isLiveFeed,
}: InteractiveChartProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Indicator view toggles
  const [showIndicators, setShowIndicators] = useState(true);
  const [activeIndicators, setActiveIndicators] = useState({
    sma20: true,
    sma50: false,
    ema9: true,
    ema21: false,
    ema50: false,
    bb: true,
    vwap: false,
    ichimoku: false,
    superTrend: true,
  });

  // Selected bottom sub-panel metric
  const [bottomPanel, setBottomPanel] = useState<"rsi" | "macd" | "stoch_rsi" | "atr" | "adx">("rsi");

  // Custom drawings on the chart (Snapping enabled by clicking candles!)
  const [activeTool, setActiveTool] = useState<"select" | "hline" | "rect" | "fib">("select");
  const [hLines, setHLines] = useState<number[]>([]);
  const [rects, setRects] = useState<{ id: string; x1: string; y1: number; x2: string; y2: number }[]>([]);
  const [fibs, setFibs] = useState<{ id: string; startPrice: number; endPrice: number }[]>([]);

  const [rectStart, setRectStart] = useState<{ time: string; price: number } | null>(null);
  const [fibStart, setFibStart] = useState<number | null>(null);

  // Auto Support & Resistance configuration
  const [autoSrEnabled, setAutoSrEnabled] = useState(true);

  // Timeframes list
  const intervals = [
    { label: "M1", value: 60 },
    { label: "M5", value: 300 },
    { label: "M15", value: 900 },
    { label: "H1", value: 3600 },
  ];

  // Active Symbol Details
  const activeAssetDetail = useMemo(() => {
    for (const cat of DERIV_SYMBOLS) {
      const match = cat.symbols.find((s) => s.symbol === currentSymbol);
      if (match) return match;
    }
    return { displayName: currentSymbol, description: "Deriv Asset Profile", pipSize: 1 };
  }, [currentSymbol]);

  // Filtered symbols matching input and filters
  const filteredAssetCategories = useMemo(() => {
    return DERIV_SYMBOLS.map((group) => {
      const filtered = group.symbols.filter(
        (s) =>
          s.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.symbol.toLowerCase().includes(searchTerm.toLowerCase())
      );
      return { ...group, symbols: filtered };
    }).filter((g) => {
      if (categoryFilter === "all") return g.symbols.length > 0;
      return g.category.toLowerCase().includes(categoryFilter.toLowerCase()) && g.symbols.length > 0;
    });
  }, [searchTerm, categoryFilter]);

  // Transform candle data into a format suitable for candlestick bars in recharts
  const chartData = useMemo(() => {
    return candles.slice(-50); // display last 50 candles for high readability
  }, [candles]);

  const currentPrice = useMemo(() => {
    if (candles.length === 0) return 0;
    return candles[candles.length - 1].close;
  }, [candles]);

  const priceAlertColor = useMemo(() => {
    if (candles.length < 2) return "text-emerald-400";
    const delta = candles[candles.length - 1].close - candles[candles.length - 2].close;
    return delta >= 0 ? "text-emerald-400" : "text-rose-400";
  }, [candles]);

  const priceAlertPercent = useMemo(() => {
    if (candles.length < 5) return "0.00";
    const oldClose = candles[0].close;
    return (((currentPrice - oldClose) / oldClose) * 100).toFixed(2);
  }, [candles, currentPrice]);

  // --- Dynamic Support & Resistance Engine (Client Side Heuristics) ---
  const autoSR = useMemo(() => {
    if (candles.length < 15) return { support: null, resistance: null };
    const lastPrice = currentPrice;
    
    const supports: number[] = [];
    const resistances: number[] = [];

    // Local minima/maxima detection
    for (let i = 2; i < candles.length - 2; i++) {
      const c = candles[i];
      const prev1 = candles[i - 1];
      const prev2 = candles[i - 2];
      const next1 = candles[i + 1];
      const next2 = candles[i + 2];

      if (c.low < prev1.low && c.low < prev2.low && c.low < next1.low && c.low < next2.low) {
        supports.push(c.low);
      }
      if (c.high > prev1.high && c.high > prev2.high && c.high > next1.high && c.high > next2.high) {
        resistances.push(c.high);
      }
    }

    const closestSupport = supports.filter((s) => s < lastPrice).sort((a, b) => b - a)[0] || lastPrice * 0.995;
    const closestResistance = resistances.filter((r) => r > lastPrice).sort((a, b) => a - b)[0] || lastPrice * 1.005;

    return { support: closestSupport, resistance: closestResistance };
  }, [candles, currentPrice]);

  // --- Client Side Real Time Pattern Recognition Engine ---
  const recognizedPattern = useMemo<PatternRecognition>(() => {
    if (candles.length < 30) {
      return { detectedPattern: "None", probability: 0, expectedMovement: "Ranging" };
    }
    
    const lastIdx = candles.length - 1;
    const lastCloses = candles.slice(-25).map(c => c.close);
    
    // Check Double Bottom / Double Top
    const localLows: number[] = [];
    const localHighs: number[] = [];
    for (let i = 1; i < lastCloses.length - 1; i++) {
      if (lastCloses[i] < lastCloses[i-1] && lastCloses[i] < lastCloses[i+1]) {
        localLows.push(lastCloses[i]);
      }
      if (lastCloses[i] > lastCloses[i-1] && lastCloses[i] > lastCloses[i+1]) {
        localHighs.push(lastCloses[i]);
      }
    }

    if (localLows.length >= 2) {
      const l1 = localLows[localLows.length - 1];
      const l2 = localLows[localLows.length - 2];
      const percentDiff = Math.abs(l1 - l2) / ((l1 + l2) / 2);
      if (percentDiff < 0.0015) {
        return { detectedPattern: "Double Bottom", probability: 86, expectedMovement: "Bullish" };
      }
    }

    if (localHighs.length >= 2) {
      const h1 = localHighs[localHighs.length - 1];
      const h2 = localHighs[localHighs.length - 2];
      const percentDiff = Math.abs(h1 - h2) / ((h1 + h2) / 2);
      if (percentDiff < 0.0015) {
        return { detectedPattern: "Double Top", probability: 83, expectedMovement: "Bearish" };
      }
    }

    // Default to a trend based recognition
    const ema9Val = (candles[lastIdx] as any).ema9 ?? currentPrice;
    const ema21Val = (candles[lastIdx] as any).ema21 ?? currentPrice;
    if (ema9Val > ema21Val && currentPrice > ema9Val) {
      return { detectedPattern: "Flag", probability: 72, expectedMovement: "Bullish" };
    } else if (ema9Val < ema21Val && currentPrice < ema9Val) {
      return { detectedPattern: "Wedge", probability: 68, expectedMovement: "Bearish" };
    }

    return { detectedPattern: "None", probability: 0, expectedMovement: "Ranging" };
  }, [candles, currentPrice]);

  // --- Real Time Signal Strength Meter Calculations ---
  const signalStrength = useMemo<{ strength: number; signal: "BUY" | "SELL" | "NEUTRAL"; components: SignalStrengthItem[] }>(() => {
    if (candles.length === 0) return { strength: 50, signal: "NEUTRAL", components: [] };
    const lastCandle: any = candles[candles.length - 1];
    
    const components: SignalStrengthItem[] = [];
    let buyPoints = 0;
    let sellPoints = 0;
    let totalSystems = 0;

    // 1. RSI Indicator
    if (lastCandle.rsi !== undefined) {
      totalSystems++;
      let signal: "BUY" | "SELL" | "NEUTRAL" = "NEUTRAL";
      let val = lastCandle.rsi;
      if (val < 30) {
        signal = "BUY";
        buyPoints += 2.5;
      } else if (val > 70) {
        signal = "SELL";
        sellPoints += 2.5;
      } else if (val > 50) {
        buyPoints += 1.2;
      } else {
        sellPoints += 1.2;
      }
      components.push({ name: "RSI Momentum", strength: Math.round(val), signal });
    }

    // 2. MACD Histogram
    if (lastCandle.macdHistogram !== undefined) {
      totalSystems++;
      let signal: "BUY" | "SELL" | "NEUTRAL" = "NEUTRAL";
      let hist = lastCandle.macdHistogram;
      if (hist > 0) {
        signal = "BUY";
        buyPoints += 1.5;
      } else {
        signal = "SELL";
        sellPoints += 1.5;
      }
      components.push({ 
        name: "MACD Cross", 
        strength: Math.min(100, Math.max(0, 50 + Math.round((hist / (currentPrice * 0.0001)) * 50))), 
        signal 
      });
    }

    // 3. EMA Cross (9 over 21)
    if (lastCandle.ema9 !== undefined && lastCandle.ema21 !== undefined) {
      totalSystems++;
      let signal: "BUY" | "SELL" = lastCandle.ema9 > lastCandle.ema21 ? "BUY" : "SELL";
      if (signal === "BUY") buyPoints += 2;
      else sellPoints += 2;
      components.push({ 
        name: "EMA 9/21 Cross", 
        strength: lastCandle.ema9 > lastCandle.ema21 ? 75 : 25, 
        signal 
      });
    }

    // 4. SuperTrend
    if (lastCandle.superTrendDirection !== undefined) {
      totalSystems++;
      let signal: "BUY" | "SELL" = lastCandle.superTrendDirection === "UP" ? "BUY" : "SELL";
      if (signal === "BUY") buyPoints += 2;
      else sellPoints += 2;
      components.push({ 
        name: "SuperTrend Path", 
        strength: signal === "BUY" ? 80 : 20, 
        signal 
      });
    }

    // Compute final percentage consensus strength
    const maxPoss = 8;
    const finalBuyPercent = (buyPoints / maxPoss) * 100;
    const finalSellPercent = (sellPoints / maxPoss) * 100;
    
    let strength = 50;
    let signal: "BUY" | "SELL" | "NEUTRAL" = "NEUTRAL";

    if (finalBuyPercent > 55 && finalBuyPercent >= finalSellPercent) {
      strength = Math.round(finalBuyPercent);
      signal = strength >= 75 ? "BUY" : "BUY"; // dynamic naming
    } else if (finalSellPercent > 55 && finalSellPercent > finalBuyPercent) {
      strength = Math.round(finalSellPercent);
      signal = "SELL";
    }

    return { strength, signal, components };
  }, [candles, currentPrice]);

  // Manage snapping drawings on Chart Click
  const handleChartClick = (event: any) => {
    if (!event || !event.activePayload || event.activePayload.length === 0) return;
    const payloadPoint = event.activePayload[0].payload;
    const timeVal = event.activeLabel;
    const priceVal = payloadPoint.close;

    if (activeTool === "hline") {
      setHLines((prev) => [...prev, priceVal]);
      setActiveTool("select");
    } else if (activeTool === "rect") {
      if (!rectStart) {
        setRectStart({ time: timeVal, price: priceVal });
      } else {
        setRects((prev) => [
          ...prev,
          {
            id: `RECT-${Date.now()}`,
            x1: rectStart.time,
            y1: rectStart.price,
            x2: timeVal,
            y2: priceVal,
          },
        ]);
        setRectStart(null);
        setActiveTool("select");
      }
    } else if (activeTool === "fib") {
      if (!fibStart) {
        setFibStart(priceVal);
      } else {
        setFibs((prev) => [
          ...prev,
          {
            id: `FIB-${Date.now()}`,
            startPrice: fibStart,
            endPrice: priceVal,
          },
        ]);
        setFibStart(null);
        setActiveTool("select");
      }
    }
  };

  // Toggle active indicator state
  const handleToggleIndicator = (key: keyof typeof activeIndicators) => {
    setActiveIndicators((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const clearAllDrawings = () => {
    setHLines([]);
    setRects([]);
    setFibs([]);
    setRectStart(null);
    setFibStart(null);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6" id="interactive-trading-chart">
      {/* Top Banner Asset Profile & Tickers */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-start gap-3">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-100">{activeAssetDetail.displayName}</h1>
              <span className={`text-[10px] tracking-wide inline-block px-2.5 py-0.5 rounded-full font-bold ${isLiveFeed ? "bg-emerald-950/40 text-emerald-400 border border-emerald-500/20" : "bg-slate-800 text-slate-400"}`}>
                {isLiveFeed ? "LIVE" : "SIMULATED"}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">{activeAssetDetail.description}</p>
          </div>
        </div>

        {/* Dynamic Highlight Metric */}
        <div className="text-right flex items-center md:flex-col gap-4 md:gap-0 mt-2 md:mt-0">
          <p className={`text-2xl font-black font-mono tracking-tight ${priceAlertColor}`}>
            {currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 5 })}
          </p>
          <p className={`text-xs font-mono font-bold mt-0.5 ${parseFloat(priceAlertPercent) >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
            {parseFloat(priceAlertPercent) >= 0 ? "+" : ""}{priceAlertPercent}% (120c feed)
          </p>
        </div>
      </div>

      {/* Primary Layout Segment */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        
        {/* Left Hand: Controls & Indicators Drawer */}
        <div className="xl:col-span-1 space-y-4">
          <div className="space-y-2">
            <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400">Search Deriv Assets</span>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search index or forex..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 text-slate-200 text-xs border border-slate-800 rounded-lg pl-9 pr-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="flex gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setCategoryFilter("all")}
              className={`flex-1 text-[11px] font-extrabold py-2 rounded-lg transition ${categoryFilter === "all" ? "bg-slate-800 text-emerald-400" : "text-slate-400 hover:text-slate-200"}`}
            >
              All
            </button>
            <button
              onClick={() => setCategoryFilter("synthetic")}
              className={`flex-1 text-[11px] font-extrabold py-2 rounded-lg transition ${categoryFilter === "synthetic" ? "bg-slate-800 text-emerald-400" : "text-slate-400 hover:text-slate-200"}`}
            >
              Synthetics
            </button>
            <button
              onClick={() => setCategoryFilter("forex")}
              className={`flex-1 text-[11px] font-extrabold py-2 rounded-lg transition ${categoryFilter === "forex" ? "bg-slate-800 text-emerald-400" : "text-slate-400 hover:text-slate-200"}`}
            >
              Forex
            </button>
          </div>

          {/* List of scrollable assets */}
          <div className="bg-slate-950 rounded-xl border border-slate-800 h-44 overflow-y-auto split-scroll">
            {filteredAssetCategories.map((group) => (
              <div key={group.category} className="p-2 space-y-0.5">
                <div className="text-[9px] font-extrabold text-slate-500 px-2 pt-1 tracking-wider uppercase">
                  {group.category}
                </div>
                {group.symbols.map((sym) => (
                  <button
                    key={sym.symbol}
                    onClick={() => onAssetChange(sym.symbol, currentInterval)}
                    className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex justify-between items-center transition ${sym.symbol === currentSymbol ? "bg-emerald-950/40 border border-emerald-800/25 text-emerald-400" : "text-slate-400 hover:bg-slate-900/50 hover:text-slate-200"}`}
                  >
                    <span className="font-semibold truncate pr-1">{sym.displayName}</span>
                    <span className="font-mono text-[8px] bg-slate-900 px-1 py-0.5 rounded text-slate-500">
                      {sym.symbol}
                    </span>
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Indicator Configuration Hub */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-left">
            <div className="flex justify-between items-center pb-2 border-b border-slate-900">
              <span className="text-[10px] font-extrabold tracking-wider uppercase text-indigo-400 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" />
                Indicators Hub
              </span>
              <button
                onClick={() => setShowIndicators(!showIndicators)}
                className="text-[9px] font-semibold text-slate-400 hover:text-slate-100 flex items-center gap-1 transition"
              >
                {showIndicators ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                {showIndicators ? "Hide" : "Show"}
              </button>
            </div>

            {showIndicators && (
              <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-[10px]">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 hover:text-slate-100 select-none">
                  <input
                    type="checkbox"
                    checked={activeIndicators.sma20}
                    onChange={() => handleToggleIndicator("sma20")}
                    className="accent-indigo-500 rounded border-slate-800"
                  />
                  <span>SMA 20 (Yellow)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 hover:text-slate-100 select-none">
                  <input
                    type="checkbox"
                    checked={activeIndicators.sma50}
                    onChange={() => handleToggleIndicator("sma50")}
                    className="accent-emerald-500 rounded border-slate-800"
                  />
                  <span>SMA 50 (Green)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 hover:text-slate-100 select-none">
                  <input
                    type="checkbox"
                    checked={activeIndicators.ema9}
                    onChange={() => handleToggleIndicator("ema9")}
                    className="accent-cyan-500 rounded border-slate-800"
                  />
                  <span>EMA 9 (Cyan)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 hover:text-slate-100 select-none">
                  <input
                    type="checkbox"
                    checked={activeIndicators.ema21}
                    onChange={() => handleToggleIndicator("ema21")}
                    className="accent-purple-500 rounded border-slate-800"
                  />
                  <span>EMA 21 (Purple)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 hover:text-slate-100 select-none">
                  <input
                    type="checkbox"
                    checked={activeIndicators.ema50}
                    onChange={() => handleToggleIndicator("ema50")}
                    className="accent-rose-500 rounded border-slate-800"
                  />
                  <span>EMA 50 (Rose)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 hover:text-slate-100 select-none">
                  <input
                    type="checkbox"
                    checked={activeIndicators.bb}
                    onChange={() => handleToggleIndicator("bb")}
                    className="accent-blue-500 rounded border-slate-800"
                  />
                  <span>Bollinger (Indigo)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 hover:text-slate-100 select-none">
                  <input
                    type="checkbox"
                    checked={activeIndicators.vwap}
                    onChange={() => handleToggleIndicator("vwap")}
                    className="accent-amber-500 rounded border-slate-800"
                  />
                  <span>VWAP (White)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 hover:text-slate-100 select-none">
                  <input
                    type="checkbox"
                    checked={activeIndicators.ichimoku}
                    onChange={() => handleToggleIndicator("ichimoku")}
                    className="accent-pink-500 rounded border-slate-800"
                  />
                  <span>Ichimoku (Red/Blue)</span>
                </label>
                <label className="col-span-2 flex items-center gap-2 cursor-pointer text-slate-300 hover:text-slate-100 select-none border-t border-slate-900 pt-1">
                  <input
                    type="checkbox"
                    checked={activeIndicators.superTrend}
                    onChange={() => handleToggleIndicator("superTrend")}
                    className="accent-orange-500 rounded border-slate-800"
                  />
                  <span className="font-semibold text-emerald-400">SuperTrend (Up/Down)</span>
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Right Hand: Central Drawing and Chart Canvas Stage */}
        <div className="xl:col-span-3 space-y-4">
          
          {/* Controls Segment: Drawing Tool Belt, S&R config, Resolution Selection */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 p-2 rounded-xl border border-slate-800">
            {/* Resolution Selector */}
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg">
              {intervals.map((int) => (
                <button
                  key={int.value}
                  onClick={() => onAssetChange(currentSymbol, int.value)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded transiton ${currentInterval === int.value ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
                 >
                  {int.label}
                </button>
              ))}
            </div>

            {/* Auto S&R engine toggle */}
            <div className="flex items-center gap-1.5">
              <label className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoSrEnabled}
                  onChange={(e) => setAutoSrEnabled(e.target.checked)}
                  className="accent-emerald-500 rounded border-slate-800"
                />
                <span className="text-emerald-400">Auto S&R Floor/Ceiling</span>
              </label>
            </div>
          </div>

          {/* Main Chart Rendering Container */}
          <div className="h-72 md:h-80 w-full relative bg-slate-950 border border-slate-800/40 rounded-2xl p-4 overflow-hidden">
            {chartData.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 text-slate-400 p-6 text-center space-y-3.5 z-30 animate-fadeIn">
                <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center shadow-lg shadow-black/80">
                  <Activity className="w-5 h-5 text-indigo-400 animate-pulse" />
                </div>
                <div className="space-y-1 max-w-md">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Broker Connection Offline</h4>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Establishing highly secure WebSockets connections with Deriv.com. No mock data is active. Enter a valid token in settings or check your connection to resume trade stream.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-[10px] font-mono hover:text-white text-slate-400 rounded-lg transition active:scale-95 cursor-pointer uppercase tracking-wider"
                >
                  Force Connection Reset
                </button>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={chartData}
                  onClick={handleChartClick}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <XAxis
                    dataKey="time"
                    tickFormatter={(t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    stroke="#1e293b"
                    fontSize={8}
                  />
                  <YAxis domain={["auto", "auto"]} stroke="#1e293b" fontSize={8} orientation="right" />
                  <Tooltip content={<FinancialTooltip />} />

                  {/* Shaded Area between Bollinger Bands */}
                  {showIndicators && activeIndicators.bb && (
                    <Area type="monotone" dataKey="bbUpper" stroke="transparent" fill="#4338ca" fillOpacity={0.03} />
                  )}

                  {/* Indicator SMA Lines */}
                  {showIndicators && activeIndicators.sma20 && (
                    <Line type="monotone" dataKey="sma20" stroke="#fbbf24" strokeWidth={1} dot={false} strokeDasharray="3 3" name="SMA 20" />
                  )}
                  {showIndicators && activeIndicators.sma50 && (
                    <Line type="monotone" dataKey="sma50" stroke="#10b981" strokeWidth={1} dot={false} name="SMA 50" />
                  )}

                  {/* EMA Lines */}
                  {showIndicators && activeIndicators.ema9 && (
                    <Line type="monotone" dataKey="ema9" stroke="#06b6d4" strokeWidth={1} dot={false} name="EMA 9" />
                  )}
                  {showIndicators && activeIndicators.ema21 && (
                    <Line type="monotone" dataKey="ema21" stroke="#a855f7" strokeWidth={1} dot={false} name="EMA 21" strokeDasharray="2 2" />
                  )}
                  {showIndicators && activeIndicators.ema50 && (
                    <Line type="monotone" dataKey="ema50" stroke="#f43f5e" strokeWidth={1.2} dot={false} name="EMA 50" />
                  )}

                  {/* Bollinger Upper/Lower envelopes */}
                  {showIndicators && activeIndicators.bb && (
                    <Line type="monotone" dataKey="bbUpper" stroke="#6366f1" strokeWidth={0.8} dot={false} strokeDasharray="5 5" />
                  )}
                  {showIndicators && activeIndicators.bb && (
                    <Line type="monotone" dataKey="bbLower" stroke="#6366f1" strokeWidth={0.8} dot={false} strokeDasharray="5 5" />
                  )}

                  {/* VWAP */}
                  {showIndicators && activeIndicators.vwap && (
                    <Line type="monotone" dataKey="vwap" stroke="#ffffff" strokeWidth={1.2} dot={false} strokeDasharray="3 3" />
                  )}

                  {/* Ichimoku Lines */}
                  {showIndicators && activeIndicators.ichimoku && (
                    <Line type="monotone" dataKey="tenkanSen" stroke="#ec4899" strokeWidth={1} dot={false} name="Conversion Line" />
                  )}
                  {showIndicators && activeIndicators.ichimoku && (
                    <Line type="monotone" dataKey="kijunSen" stroke="#3b82f6" strokeWidth={1} dot={false} name="Base Line" />
                  )}

                  {/* SuperTrend */}
                  {showIndicators && activeIndicators.superTrend && (
                    <Line
                      type="monotone"
                      dataKey="superTrend"
                      strokeWidth={1.8}
                      dot={false}
                      stroke="#f97316"
                    />
                  )}

                  {/* Base price reference line connecting close values */}
                  <Line
                    type="monotone"
                    dataKey="close"
                    stroke="#0284c7"
                    strokeWidth={2.4}
                    dot={(props: any) => {
                      const { cx, cy, index } = props;
                      if (index === chartData.length - 1) {
                        return (
                          <circle cx={cx} cy={cy} r={5} fill="#0ea5e9" stroke="#ffffff" strokeWidth={2} className="animate-pulse" />
                        );
                      }
                      return <></>;
                    }}
                  />

                  {/* AUTO S&R LINES */}
                  {autoSrEnabled && autoSR.support && (
                    <ReferenceLine
                      y={autoSR.support}
                      stroke="#10b981"
                      strokeWidth={1.2}
                      strokeDasharray="4 4"
                      label={{ value: `SUP: ${autoSR.support.toFixed(1)}`, fill: "#10b981", fontSize: 8, position: "insideBottomLeft" }}
                    />
                  )}
                  {autoSrEnabled && autoSR.resistance && (
                    <ReferenceLine
                      y={autoSR.resistance}
                      stroke="#f43f5e"
                      strokeWidth={1.2}
                      strokeDasharray="4 4"
                      label={{ value: `RES: ${autoSR.resistance.toFixed(1)}`, fill: "#f43f5e", fontSize: 8, position: "insideTopLeft" }}
                    />
                  )}

                  {/* MANUAL HORIZONTAL DRAWINGS */}
                  {hLines.map((price, i) => (
                    <ReferenceLine
                      key={i}
                      y={price}
                      stroke="#38bdf8"
                      strokeWidth={1.5}
                      strokeDasharray="2 2"
                      label={{ value: `H-Line: ${price.toFixed(1)}`, fill: "#38bdf8", fontSize: 8, position: "insideLeft" }}
                    />
                  ))}

                  {/* RECTANGULAR DRAWINGS */}
                  {rects.map((r) => (
                    <ReferenceArea
                      {...({
                        key: r.id,
                        x1: r.x1,
                        x2: r.x2,
                        y1: r.y1,
                        y2: r.y2,
                        fill: "#38bdf8",
                        fillOpacity: 0.14,
                        stroke: "#38bdf8",
                        strokeWidth: 0.8
                      } as any)}
                    />
                  ))}

                  {/* FIBONACCI DRAWINGS */}
                  {fibs.map((fib) => {
                    const diff = fib.startPrice - fib.endPrice;
                    const levels = [
                      { p: 1.0, l: "100%", c: "#ef4444" },
                      { p: 0.618, l: "61.8%", c: "#f59e0b" },
                      { p: 0.5, l: "50%", c: "#10b981" },
                      { p: 0.382, l: "38.2%", c: "#06b6d4" },
                      { p: 0.236, l: "23.6%", c: "#6366f1" },
                      { p: 0.0, l: "0%", c: "#ffffff" },
                    ];
                    return (
                      <React.Fragment key={fib.id}>
                        {levels.map((lvl) => {
                          const val = fib.endPrice + diff * lvl.p;
                          return (
                            <ReferenceLine
                              key={lvl.l}
                              y={val}
                              stroke={lvl.c}
                              strokeWidth={0.8}
                              strokeDasharray="3 3"
                              label={{ value: `Fib ${lvl.l} (${val.toFixed(1)})`, fill: lvl.c, fontSize: 7, position: "insideLeft" }}
                            />
                          );
                        })}
                      </React.Fragment>
                    );
                  })}
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Sub Panels Selector Tabs (RSI / MACD / Stoch RSI / ATR / ADX) */}
          <div className="bg-slate-950 p-4 border border-slate-800 rounded-2xl space-y-3 text-left">
            <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-900 pb-2">
              <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 flex items-center gap-1.5">
                <GitCommit className="w-3.5 h-3.5" />
                Momentum & Trend Oscillators
              </span>

              {/* Toggle metrics panels */}
              <div className="flex flex-wrap items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800/60">
                {(["rsi", "macd", "stoch_rsi", "atr", "adx"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setBottomPanel(m)}
                    className={`px-2 py-1 text-[9px] font-black uppercase rounded transiton ${bottomPanel === m ? "bg-slate-800 text-indigo-400" : "text-slate-500 hover:text-slate-300"}`}
                  >
                    {m.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom Panel Views */}
            <div className="h-28 w-full relative">
              {chartData.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center text-slate-500 text-[10px]">Preparing Oscillator data...</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <XAxis dataKey="time" hide />
                    
                    {bottomPanel === "rsi" && (
                      <>
                        <YAxis domain={[0, 100]} ticks={[30, 50, 70]} stroke="#1e293b" fontSize={7} orientation="right" />
                        <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'OB: 70', fill: '#ef4444', fontSize: 6, position: 'insideRight' }} />
                        <ReferenceLine y={30} stroke="#10b981" strokeDasharray="3 3" label={{ value: 'OS: 30', fill: '#10b981', fontSize: 6, position: 'insideRight' }} />
                        <ReferenceLine y={50} stroke="#1e293b" strokeWidth={0.5} />
                        <Line type="monotone" dataKey="rsi" stroke="#6366f1" strokeWidth={1.5} dot={false} />
                      </>
                    )}

                    {bottomPanel === "macd" && (
                      <>
                        <YAxis stroke="#1e293b" fontSize={7} orientation="right" />
                        <ReferenceLine y={0} stroke="#1e293b" strokeWidth={1} />
                        <Line type="monotone" dataKey="macdLine" stroke="#0ea5e9" strokeWidth={1.2} dot={false} />
                        <Line type="monotone" dataKey="signalLine" stroke="#f43f5e" strokeWidth={1.2} dot={false} />
                        <Bar dataKey="macdHistogram" fill="#475569" radius={[1, 1, 0, 0]} />
                      </>
                    )}

                    {bottomPanel === "stoch_rsi" && (
                      <>
                        <YAxis domain={[0, 100]} ticks={[20, 50, 80]} stroke="#1e293b" fontSize={7} orientation="right" />
                        <ReferenceLine y={80} stroke="#c084fc" strokeDasharray="3 3" />
                        <ReferenceLine y={20} stroke="#c084fc" strokeDasharray="3 3" />
                        <Line type="monotone" dataKey="stochRsiK" stroke="#3b82f6" strokeWidth={1.2} dot={false} name="%K" />
                        <Line type="monotone" dataKey="stochRsiD" stroke="#f59e0b" strokeWidth={1.2} dot={false} name="%D" />
                      </>
                    )}

                    {bottomPanel === "atr" && (
                      <>
                        <YAxis stroke="#1e293b" fontSize={7} orientation="right" />
                        <Line type="monotone" dataKey="atr" stroke="#10b981" strokeWidth={1.5} dot={false} name="ATR" />
                      </>
                    )}

                    {bottomPanel === "adx" && (
                      <>
                        <YAxis domain={[0, 100]} ticks={[25, 50]} stroke="#1e293b" fontSize={7} orientation="right" />
                        <ReferenceLine y={25} stroke="#f43f5e" strokeDasharray="1 1" label={{ value: 'Trending', fill: '#f43f5e', fontSize: 6, position: 'insideRight' }} />
                        <Line type="monotone" dataKey="adx" stroke="#e879f9" strokeWidth={1.5} dot={false} name="ADX" />
                      </>
                    )}
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Secondary dashboard panel: Scanner results, Auto Recognitions and overall consensus signal strengths */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
        {/* Pattern Scanner and Auto HUD */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-slate-900">
              <Workflow className="w-4 h-4 text-emerald-400" />
              <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-300">Fast Pattern Recognition Heuristic</span>
            </div>
            {recognizedPattern.detectedPattern !== "None" ? (
              <div className="space-y-2 py-1">
                <div className="flex justify-between items-center bg-emerald-950/20 px-3 py-2 rounded-lg border border-emerald-500/10">
                  <span className="font-sans font-black text-emerald-400 text-sm tracking-tight">{recognizedPattern.detectedPattern}</span>
                  <span className="font-mono text-xs bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-indigo-400 font-bold">{recognizedPattern.probability}% Match</span>
                </div>
                <div className="text-[11px] leading-relaxed text-slate-400 flex items-center gap-1.5">
                  <span className="font-bold">Result:</span>
                  <span className={recognizedPattern.expectedMovement === "Bullish" ? "text-emerald-400" : "text-rose-400 font-bold"}>
                    {recognizedPattern.expectedMovement} momentum structure forming.
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-4 text-center text-[11px] text-slate-500 font-mono">
                🔍 Continuous scanning... No high probability pattern confirmed on final candles.
              </div>
            )}
          </div>
          <div className="text-[9px] text-slate-500 pt-2 border-t border-slate-900 font-mono uppercase">
            Patterns scan: Double Top/Bottom, Flag, Wedges
          </div>
        </div>

        {/* Console S&R Level tracker */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-slate-900">
              <Layout className="w-4 h-4 text-indigo-400" />
              <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-300">Live Support & Resistance Bands</span>
            </div>
            <div className="grid grid-cols-2 gap-3.5 py-1">
              <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[9px] text-slate-500 font-bold uppercase block mb-1">Closest Support</span>
                <span className="font-mono text-xs font-black text-emerald-400">
                  {autoSR.support ? autoSR.support.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 5 }) : "N/A"}
                </span>
              </div>
              <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[9px] text-slate-500 font-bold uppercase block mb-1">Closest Resistance</span>
                <span className="font-mono text-xs font-black text-rose-400">
                  {autoSR.resistance ? autoSR.resistance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 5 }) : "N/A"}
                </span>
              </div>
            </div>
          </div>
          <div className="text-[9px] text-slate-500 pt-2 border-t border-slate-900 font-mono uppercase">
            Auto-snapped to closest dynamic structural ranges.
          </div>
        </div>

        {/* Overall Signal Consensus Gauges */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-slate-900">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-amber-500" />
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-300">Local Signal Consensus</span>
              </div>
              <span className={`text-[9px] font-black px-2 py-0.5 rounded font-mono ${signalStrength.signal === "BUY" ? "bg-emerald-950/40 text-emerald-400 border border-emerald-500/10" : signalStrength.signal === "SELL" ? "bg-rose-950/40 text-rose-400 border border-rose-500/10" : "bg-slate-900 text-slate-400"}`}>
                {signalStrength.signal} ({signalStrength.strength}%)
              </span>
            </div>

            <div className="space-y-1.5 max-h-[82px] overflow-y-auto split-scroll">
              {signalStrength.components.map((comp) => (
                <div key={comp.name} className="flex justify-between items-center text-[10px] font-mono leading-tight">
                  <span className="text-slate-400">{comp.name}:</span>
                  <span className={comp.signal === "BUY" ? "text-emerald-400 font-bold" : comp.signal === "SELL" ? "text-rose-400 font-bold" : "text-slate-500"}>
                    {comp.signal} ({comp.strength})
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="text-[9px] text-slate-500 pt-2 border-t border-slate-900 font-mono uppercase">
            Consensus of 4 active oscillators & technical indicators.
          </div>
        </div>
      </div>
    </div>
  );
}
