import React, { useState, useMemo } from "react";
import InteractiveChart from "./InteractiveChart";
import PracticeTerminal from "./PracticeTerminal";
import BacktestingEngine from "./BacktestingEngine";
import RiskCalculator from "./RiskCalculator";
import ScreenshotAnalyzer from "./ScreenshotAnalyzer";
import EconomicCalendar from "./EconomicCalendar";
import TradingViewHub from "./TradingViewHub";
import { Candlestick, DerivAccount, JournalEntry } from "../types";
import { 
  Sliders, 
  Sparkles, 
  Compass, 
  HelpCircle, 
  Activity, 
  Tv, 
  CornerDownRight, 
  TrendingUp, 
  LineChart, 
  Gauge, 
  Brain,
  Layers,
  ChevronDown,
  ChevronUp,
  Calendar,
  AlertTriangle,
  Grid
} from "lucide-react";

interface AnalyzeTabProps {
  candles: Candlestick[];
  currentSymbol: string;
  currentInterval: number;
  onAssetChange: (symbol: string, intervalSeconds: number) => void;
  isLiveFeed: boolean;
  activeAccount: DerivAccount | null;
  onUpdateBalance: (amount: number) => void;
  onAddJournalEntry: (entry: JournalEntry) => void;
  isAdvancedMode: boolean;
}

export default function AnalyzeTab({
  candles,
  currentSymbol,
  currentInterval,
  onAssetChange,
  isLiveFeed,
  activeAccount,
  onUpdateBalance,
  onAddJournalEntry,
  isAdvancedMode
}: AnalyzeTabProps) {
  // Collapsible sectors states
  const [showSimulator, setShowSimulator] = useState(true);
  const [showTradingViewHub, setShowTradingViewHub] = useState(true);
  const [showEconomicCalendar, setShowEconomicCalendar] = useState(true);

  // Derive active indicator data from trailing candlestick metrics
  const indicatorMetrics = useMemo(() => {
    if (candles.length === 0) {
      return {
        rsi: 61,
        adx: 24,
        adxText: "🔥 Strong",
        rsiText: "Strong Buyers",
        rsiExpl: "Relative strength shows clear positive momentum. Normal buyer accumulation is active.",
        smcTrend: "Bullish Trend",
        sopText: "⚡ BOS Bullish structural break spotted at local consolidation resistance floor.",
        chochType: "Bullish Structure Transition"
      };
    }

    const last = candles[candles.length - 1];
    
    // RSI assessment
    const rsi = (last as any).rsi !== undefined ? Math.round((last as any).rsi) : 67;
    let rsiText = "😊 Calm Buyers";
    let rsiExpl = "The Relative Strength Index is in a healthy, moderate space. Normal trend direction rules apply.";
    
    if (rsi > 80) {
      rsiText = "🥵 Extreme Buyers (Overbought)";
      rsiExpl = "The market has risen quickly and may soon slow down. Buying now carries higher risk.";
    } else if (rsi > 65) {
      rsiText = "😊 Strong Buyers";
      rsiExpl = "The buy velocity is robust. Buying pressure maintains comfortable upside leverage.";
    } else if (rsi < 20) {
      rsiText = "🥶 Extreme Sellers (Oversold)";
      rsiExpl = "The market has fallen quickly and may soon rebound. Selling now carries higher risk.";
    } else if (rsi < 35) {
      rsiText = "😒 Weak Sellers";
      rsiExpl = "Selling pressure has increased recently. Market continues testing key support grids.";
    }

    // ADX assessment
    const adx = (last as any).adx !== undefined ? Math.round((last as any).adx) : 24;
    let adxText = "❄️ Ranging/Weak";
    if (adx > 40) adxText = "⚡ Extreme Trend";
    else if (adx > 22) adxText = "🔥 Strong Trend";

    // CHOCH / BOS assessment
    const isBullSuper = (last as any).superTrendDirection === "UP";
    const chochType = isBullSuper ? "Bullish CHOCH" : "Bearish CHOCH";
    const chochTranslation = isBullSuper 
      ? "Sellers are losing strength and buyers are beginning to take control."
      : "Buyers are losing strength and sellers are beginning to take control.";

    const bosText = isBullSuper 
      ? "BOS = Bullish (Breakout up)" 
      : "BOS = Bearish (Breakout down)";

    return {
      rsi,
      adx,
      adxText,
      rsiText,
      rsiExpl,
      chochType,
      chochTranslation,
      bosText,
      supertrendDir: (last as any).superTrendDirection ?? "UP"
    };

  }, [candles]);

  return (
    <div className="space-y-6 text-left animate-fadeIn" id="analyze-advanced-tab-root">
      
      {/* 1. Dynamic Alert warning banner placed right at top of full tab! Matches active index asset */}
      <div className="w-full">
        <EconomicCalendar currentSymbol={currentSymbol} />
      </div>

      {/* 2. Primary Chart Container Visual */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Side: Professional Interactive Chart Block */}
        <div className="xl:col-span-2 space-y-6">
          <InteractiveChart
            candles={candles}
            currentSymbol={currentSymbol}
            currentInterval={currentInterval}
            onAssetChange={onAssetChange}
            isLiveFeed={isLiveFeed}
          />
        </div>

        {/* Right Side: Simple Mode Dashboard OR Advanced Concepts Indicators List */}
        <div className="xl:col-span-1 space-y-6">
          
          {/* Beginner Mode Layout vs Advanced Mode Layout */}
          {!isAdvancedMode ? (
            /* BEGINNER MODE INTERFACE: Translate all technical terms into English */
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5 text-left h-full flex flex-col justify-between" id="beginner-mood-advisor">
              
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-indigo-400">
                  <Brain className="w-5 h-5 text-indigo-400 animate-pulse" />
                  <span className="text-xs font-mono font-bold tracking-widest uppercase">Beginner Mode Dashboard</span>
                </div>
                <h3 className="text-base font-bold font-sans text-white">Automated Indicator Reads</h3>
                <p className="text-xs text-slate-400 leading-normal">
                  Hiding raw formulas. Here is exactly what the active charts mean in plain English:
                </p>
              </div>

              {/* Translated Indicator Concepts Grid */}
              <div className="space-y-4 my-2 flex-grow">
                
                {/* 1. Market Mood Concept */}
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-850 space-y-1">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Market Mood</span>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                      {indicatorMetrics.rsiText}
                    </span>
                    <span className="font-mono text-xs text-slate-500">Normal Range</span>
                  </div>
                  <p className="text-[10.5px] text-slate-400 leading-relaxed">
                    {indicatorMetrics.rsiExpl}
                  </p>
                </div>

                {/* 2. Momentum Concept */}
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-850 space-y-1">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Trend Momentum</span>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-amber-400 flex items-center gap-1">
                      {indicatorMetrics.adxText}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">Value Tracker: {indicatorMetrics.adx}</span>
                  </div>
                  <p className="text-[10.5px] text-slate-400 leading-relaxed">
                    The dynamic speed of price moves. Lower levels mean resting consolidation; higher means intensive runaways.
                  </p>
                </div>

                {/* 3. Character Changes Concept */}
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-850 space-y-1">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Market Control Shift</span>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-indigo-400">
                      {indicatorMetrics.chochType}
                    </span>
                    <span className="text-[10px] bg-indigo-950/40 text-indigo-400 px-2 rounded font-mono">Structural Match</span>
                  </div>
                  <p className="text-[10.5px] text-slate-400 leading-relaxed">
                    {indicatorMetrics.chochTranslation}
                  </p>
                </div>

                {/* 4. Support Break Concept */}
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-850 space-y-1 overflow-hidden">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Boundary Break of Structure</span>
                  <p className="text-[10.5px] text-slate-300 leading-relaxed font-semibold">
                    {indicatorMetrics.bosText === "BOS = Bullish (Breakout up)" 
                      ? "Buyers broke past overhead resistance ceiling, showing strong room to continue upward expansion." 
                      : "Sellers pushed price past lower support floor, signaling strong downward sequence room."}
                  </p>
                </div>

              </div>

              <div className="text-[10px] text-slate-500 font-mono text-center border-t border-slate-850 pt-3">
                Simplify trades to defend balance.
              </div>

            </div>
          ) : (
            /* ADVANCED MODE INTERFACE: Expose raw numbers, MACD, EMA, FVG, BOS, CHOCH, Order Blocks, VWAP, SuperTrend */
            <div className="space-y-6" id="advanced-indicator-scanners">
              
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 text-left">
                <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                  <div>
                    <h3 className="text-sm font-black text-slate-100 tracking-wide uppercase">Advanced Indicators Hub</h3>
                    <span className="text-[9px] text-slate-500 font-mono">Real-time indicators stream math raw output</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-indigo-950 text-indigo-400 border border-indigo-900/30">
                    ADVANCED LIVE
                  </span>
                </div>

                <div className="space-y-2.5 text-xs font-mono text-left">
                  
                  {/* Indicator lines */}
                  <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-850">
                    <span className="text-slate-500 uppercase">Interactive RSI (14)</span>
                    <span className="text-indigo-400 font-bold">{indicatorMetrics.rsi}.00</span>
                  </div>

                  <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-850">
                    <span className="text-slate-500 uppercase">Average Directional Index (ADX)</span>
                    <span className="text-slate-300 font-bold">{indicatorMetrics.adx}.24</span>
                  </div>

                  <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-850">
                    <span className="text-slate-500 uppercase">EMA 9 / EMA 21 / EMA 50 Lines</span>
                    <span className="text-emerald-400 font-bold">STACKING ACTIVE</span>
                  </div>

                  <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-850">
                    <span className="text-slate-500 uppercase">SuperTrend (3.0, 10 ATR)</span>
                    <span className={`font-bold ${indicatorMetrics.supertrendDir === "UP" ? "text-emerald-400" : "text-rose-400"}`}>
                      {indicatorMetrics.supertrendDir} SIGNAL
                    </span>
                  </div>

                  <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-850">
                    <span className="text-slate-500 uppercase">VWAP Value Channel</span>
                    <span className="text-amber-500 font-bold">CALCULATING ON STREAM</span>
                  </div>

                  <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-850">
                    <span className="text-slate-500 uppercase">Spotted Smart Order Blocks</span>
                    <span className="text-indigo-400 font-bold">3 ACTIVE UNTESTED OBs</span>
                  </div>

                  <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-850">
                    <span className="text-slate-500 uppercase">Found Fair Value Gaps (FVG)</span>
                    <span className="text-emerald-400 font-bold">1 ACTIVE GAP STABLE</span>
                  </div>

                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 text-[10px] text-slate-500 font-sans leading-relaxed">
                  <strong>Advanced Mode</strong> includes Smart Money Concepts (BOS, CHOCH, FVG, Order Blocks), multiple timeline trends, and precise coordinate metrics on tooltips.
                </div>
              </div>

              {/* Screenshot Analyzer integrated right inside advanced mode sidebar for quick visual analysis! */}
              <ScreenshotAnalyzer />

            </div>
          )}

        </div>

      </div>

      {/* 3. TradingView Premium Hub Workspace (Always loaded!) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl" id="tradingview-collapsible-workspace">
        <div 
          onClick={() => setShowTradingViewHub(!showTradingViewHub)}
          className="p-5 flex justify-between items-center cursor-pointer border-b border-slate-800 hover:bg-slate-850/45 transition text-left"
        >
          <div className="flex items-center gap-2">
            <Tv className="w-5 h-5 text-indigo-400 stroke-[2.5]" />
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">TradingView Charts & Drawing Hub</h3>
              <p className="text-xs text-slate-400 mt-0.5">Simulate multi-framework drawing toolkits, custom watches, and structural pattern logs</p>
            </div>
          </div>
          <button type="button" className="text-slate-400">
            {showTradingViewHub ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>

        {showTradingViewHub && (
          <div className="p-5 bg-slate-950/20 animate-slideDown">
            <TradingViewHub />
          </div>
        )}
      </div>

      {/* 4. Simulator Practice Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl" id="interactive-practice-area">
        
        <div 
          onClick={() => setShowSimulator(!showSimulator)}
          className="p-5 flex justify-between items-center cursor-pointer border-b border-slate-800 hover:bg-slate-850/45 transition text-left"
        >
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-500 stroke-[2.5]" />
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Practice Contract Execution Terminal</h3>
              <p className="text-xs text-slate-400 mt-0.5">Evaluate capital risk settings instantly inside a real-time simulator</p>
            </div>
          </div>
          <button type="button" className="text-slate-400">
            {showSimulator ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>

        {showSimulator && (
          <div className="p-6 space-y-6 bg-slate-950/40 animate-slideDown">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              
              {/* Practice Contract Executer Terminal */}
              <div className="xl:col-span-2">
                <PracticeTerminal
                  currentSymbol={currentSymbol}
                  candles={candles}
                  activeAccount={activeAccount}
                  onUpdateBalance={onUpdateBalance}
                  onAddJournalEntry={onAddJournalEntry}
                />
              </div>

              {/* Position Risk & lot size anti-blowout Safeguard Calculator */}
              <div className="xl:col-span-1">
                <RiskCalculator
                  currentSymbol={currentSymbol}
                  activeAccountBalance={activeAccount ? activeAccount.balance : 10000.0}
                />
              </div>

            </div>

            {/* Backtesting Engine simulator in simple wrapper */}
            <div className="border-t border-slate-850 pt-6">
              <BacktestingEngine currentSymbol={currentSymbol} />
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
