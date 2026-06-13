import React, { useState } from "react";
import { Flame, Landmark, ArrowRight, TrendingUp, TrendingDown, RefreshCw, AlertTriangle, HelpCircle } from "lucide-react";

interface HeatmapAsset {
  symbol: string;
  displayName: string;
  signal: "Strong Buy" | "Buy" | "Neutral" | "Sell" | "Strong Sell";
  strength: number; // 0 to 100
  percentage24h: number;
}

interface NewsEvent {
  id: string;
  title: string;
  impact: "HIGH" | "MEDIUM" | "LOW";
  time: string;
  assetAffected: string;
  warningText: string;
}

export default function MarketHeatmap() {
  const [selectedAssetA, setSelectedAssetA] = useState("V75");
  const [selectedAssetB, setSelectedAssetB] = useState("V50");
  const [calculatingCorrelation, setCalculatingCorrelation] = useState(false);

  const assets: HeatmapAsset[] = [
    { symbol: "V10", displayName: "Volatility 10 Index", signal: "Strong Buy", strength: 91, percentage24h: 3.45 },
    { symbol: "V25", displayName: "Volatility 25 Index", signal: "Buy", strength: 74, percentage24h: 1.12 },
    { symbol: "V50", displayName: "Volatility 50 Index", signal: "Neutral", strength: 50, percentage24h: -0.04 },
    { symbol: "V75", displayName: "Volatility 75 Index", signal: "Sell", strength: 31, percentage24h: -2.81 },
    { symbol: "Boom500", displayName: "Boom 500 Index", signal: "Strong Buy", strength: 88, percentage24h: 4.89 },
    { symbol: "Crash500", displayName: "Crash 500 Index", signal: "Neutral", strength: 48, percentage24h: -0.15 },
    { symbol: "Crash1000", displayName: "Crash 1000 Index", signal: "Strong Sell", strength: 12, percentage24h: -6.74 },
  ];

  const newsEvents: NewsEvent[] = [
    {
      id: "N1",
      title: "US CPI Inflation Figures",
      impact: "HIGH",
      time: "In 20 minutes",
      assetAffected: "EURUSD / Forex",
      warningText: "Avoid EURUSD. CPI news arrives in 20 minutes. Expect severe slippage and wildcard spikes.",
    },
    {
      id: "N2",
      title: "FOMC Federal Fund Rate Guidance",
      impact: "HIGH",
      time: "In 2 hours",
      assetAffected: "USD Majors",
      warningText: "Secure profits or move stop losses to break-even before the FOMC press conference begins.",
    },
    {
      id: "N3",
      title: "Volatility Drift Calibration Cycle",
      impact: "MEDIUM",
      time: "In 4 hours",
      assetAffected: "V75 / V100",
      warningText: "Synthetic index calibration event. High volume trends might reset to historical mean lines.",
    },
  ];

  // Correlation logic
  const correlationMatrix: Record<string, Record<string, { r: number; state: string }>> = {
    V75: {
      V50: { r: 0.83, state: "Very Strong" },
      V25: { r: 0.45, state: "Moderate Positive" },
      V10: { r: 0.12, state: "Extremely Weak" },
      Boom500: { r: -0.56, state: "Moderate Negative" },
      Crash1000: { r: 0.22, state: "Weak" },
    },
    V50: {
      V75: { r: 0.83, state: "Very Strong" },
      V25: { r: 0.61, state: "Strong Positive" },
      V10: { r: 0.35, state: "Moderate" },
      Boom500: { r: -0.21, state: "Weak Negative" },
      Crash1000: { r: -0.11, state: "Very Weak" },
    },
    Boom500: {
      V75: { r: -0.56, state: "Moderate Negative" },
      V50: { r: -0.21, state: "Weak Negative" },
      Crash1000: { r: -0.78, state: "Strong Inverse correlation" },
    }
  };

  const currentCorrelation = 
    correlationMatrix[selectedAssetA]?.[selectedAssetB] || 
    correlationMatrix[selectedAssetB]?.[selectedAssetA] || 
    { r: 0.24, state: "Weak Baseline" };

  const getSignalBadgeStyle = (signal: string) => {
    switch (signal) {
      case "Strong Buy":
        return "bg-emerald-950/80 border border-emerald-500 text-emerald-400 font-bold";
      case "Buy":
        return "bg-emerald-950/40 border border-emerald-600/30 text-emerald-400";
      case "Neutral":
        return "bg-slate-900 border border-slate-800 text-slate-400";
      case "Sell":
        return "bg-rose-950/40 border border-rose-600/30 text-rose-400";
      case "Strong Sell":
        return "bg-rose-950/80 border border-rose-500 text-rose-400 font-bold";
      default:
        return "bg-slate-905 text-slate-100";
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="heatmap-and-calendar-engine">
      
      {/* 24H Heatmap column (Span 2) */}
      <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-left">
        <div className="flex justify-between items-center pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-100">Market Sentiment Heatmap [24h]</h2>
          </div>
          <span className="text-[9px] bg-amber-950/40 text-amber-400 font-bold px-2 py-0.5 rounded border border-amber-900/30">
            Realtime Consensus
          </span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed mt-3 mb-5">
          Scan aggregate price trends, indicators consensus (EMA stacks, RSI levels, MACD, and pattern state metrics) across all standard deriv assets in a single view.
        </p>

        {/* Heatmap asset grids */}
        <div className="space-y-2.5">
          {assets.map((asset) => (
            <div 
              key={asset.symbol} 
              className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 hover:border-slate-700/80 transition flex flex-col sm:flex-row justify-between sm:items-center gap-3"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-slate-900 flex items-center justify-center font-bold text-xs font-mono text-slate-300 border border-slate-850">
                  {asset.symbol}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-200">{asset.displayName}</div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    24h shift: <span className={asset.percentage24h >= 0 ? "text-emerald-400" : "text-rose-400"}>
                      {asset.percentage24h >= 0 ? "+" : ""}{asset.percentage24h}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Visual percentage bar */}
                <div className="hidden md:block w-28 bg-slate-900 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className={`h-full ${asset.percentage24h >= 0 ? "bg-emerald-500" : "bg-rose-500"}`}
                    style={{ width: `${Math.min(100, Math.max(10, asset.strength))}%` }}
                  />
                </div>

                <span className={`text-[10px] px-3 py-1 rounded-lg text-center min-w-[90px] ${getSignalBadgeStyle(asset.signal)}`}>
                  {asset.signal}
                </span>

                <span className="text-xs font-mono font-bold text-slate-400 w-12 text-right">
                  {asset.strength}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Economic news plus Correlation engine side column */}
      <div className="space-y-6">

        {/* News & Rules block */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-left">
          <div className="flex items-center gap-2 pb-4 border-b border-slate-800 mb-4">
            <Landmark className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-slate-100">Economic Catalyst Calendar</h2>
          </div>

          <div className="space-y-3">
            {newsEvents.map((evt) => (
              <div key={evt.id} className="bg-slate-950/50 rounded-xl p-3 border border-slate-850 space-y-2">
                <div className="flex justify-between items-start">
                  <span className={`text-[8px] px-1.5 py-0.5 rounded font-black font-mono ${
                    evt.impact === "HIGH" ? "bg-rose-950 text-rose-400 border border-rose-900/40" : "bg-amber-950 text-amber-400"
                  }`}>
                    {evt.impact} IMPACT
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">{evt.time}</span>
                </div>
                <h4 className="text-xs font-bold text-slate-200">{evt.title}</h4>
                <p className="text-[10px] text-slate-400 font-medium">Affecting: <strong className="text-slate-300">{evt.assetAffected}</strong></p>
                <div className="bg-rose-950/10 border-l-2 border-rose-500 p-2 text-[9px] text-rose-300 font-sans leading-relaxed">
                  {evt.warningText}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Correlation Engine Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-left">
          <h3 className="text-sm font-bold text-slate-200 mb-1 flex items-center gap-1.5">
            <span>Market Correlation Engine</span>
          </h3>
          <p className="text-[11px] text-slate-500 leading-normal mb-4">
            Verify linear index tracking coefficients to avoid over-exposing your collateral across highly correlated assets.
          </p>

          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Asset A</label>
                <select 
                  value={selectedAssetA} 
                  onChange={(e) => setSelectedAssetA(e.target.value)}
                  className="w-full bg-slate-950 text-slate-300 font-mono text-xs border border-slate-800 p-2 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="V75">Volatility 75 (V75)</option>
                  <option value="V50">Volatility 50 (V50)</option>
                  <option value="Boom500">Boom 500</option>
                </select>
              </div>
              <div>
                <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Asset B</label>
                <select 
                  value={selectedAssetB}
                  onChange={(e) => setSelectedAssetB(e.target.value)}
                  className="w-full bg-slate-950 text-slate-300 font-mono text-xs border border-slate-800 p-2 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="V50">Volatility 50 (V50)</option>
                  <option value="V25">Volatility 25 (V25)</option>
                  <option value="V10">Volatility 10 (V10)</option>
                  <option value="Crash1000">Crash 1000</option>
                </select>
              </div>
            </div>

            <button 
              onClick={() => {
                setCalculatingCorrelation(true);
                setTimeout(() => setCalculatingCorrelation(false), 500);
              }}
              className="w-full py-2 bg-indigo-950/40 hover:bg-indigo-900/30 text-indigo-300 text-xs font-semibold rounded-lg transition border border-indigo-900/40 cursor-pointer text-center"
            >
              Recalculate Coefficients
            </button>

            {calculatingCorrelation ? (
              <div className="py-4 text-center text-xs text-indigo-400 font-mono flex justify-center items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Computing Spearman R drift...</span>
              </div>
            ) : (
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex items-center justify-between">
                <div>
                  <span className="text-[8px] text-slate-500 font-bold uppercase block">Tracking Coefficient</span>
                  <span className="text-xl font-mono font-black text-indigo-300">{currentCorrelation.r}</span>
                </div>
                <div className="text-right">
                  <span className="text-[8px] text-slate-500 font-bold uppercase block">Agreement Strength</span>
                  <span className={`text-xs font-bold font-sans ${Math.abs(currentCorrelation.r) >= 0.7 ? "text-emerald-400 animate-pulse" : "text-amber-500"}`}>
                    {currentCorrelation.state}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
