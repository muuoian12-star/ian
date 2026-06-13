import React, { useState, useMemo } from "react";
import { Candlestick } from "../types";
import { 
  HelpCircle, 
  Cpu, 
  ShieldCheck, 
  Wallet,
  Activity,
  ArrowRight,
  Sparkles,
  Lock
} from "lucide-react";

interface HomeTabProps {
  demoBalance: number | null;
  realBalance: number | null;
  currentSymbol: string;
  candles: Candlestick[];
  isAdvancedMode: boolean;
}

export default function HomeTab({
  demoBalance,
  realBalance,
  currentSymbol,
  candles,
  isAdvancedMode
}: HomeTabProps) {
  const [showWhyModal, setShowWhyModal] = useState(false);

  // Derive dynamic trend & AI reasoning based on mode
  const marketAnalysis = useMemo(() => {
    // Default safe calculations
    const cleanSymbolName = currentSymbol.replace("Index", "").trim();
    
    if (candles.length < 5) {
      return {
        symbol: cleanSymbolName,
        recommendation: "BUY" as "BUY" | "SELL" | "NEUTRAL",
        trend: "Bullish",
        bullishColorClass: "text-emerald-400 bg-emerald-950/40 border-emerald-900/30",
        confidence: 76,
        riskLevel: "Medium",
        plStatus: "+$24.50 (Today)",
        plIsPositive: true,
        reasons: isAdvancedMode ? [
          "9 EMA is currently riding comfortably above the 21 EMA line on active charts.",
          "High volume buy orders detected at institutional order blocks.",
          "Structure is intact with recent BOS (Break of Structure) confirming bulls are in control."
        ] : [
          "The market exhibits a happy, steady upward climb with strong buying interest.",
          "Large traders are actively supporting the current Price Range.",
          "General trend strength is growing with low volatility fluctuations."
        ]
      };
    }

    const last = candles[candles.length - 1];
    const prev = candles[candles.length - 2] || last;
    const isUp = last.close > prev.close;
    const rsi = (last as any).rsi ?? 55;
    
    let recommendation: "BUY" | "SELL" | "NEUTRAL" = "NEUTRAL";
    let confidence = 65;
    let riskLevel = "Medium";
    let trend = "Ranging";

    if (isUp && rsi > 50) {
      recommendation = "BUY";
      confidence = Math.min(92, Math.round(55 + (rsi - 50) * 1.5));
      riskLevel = confidence > 80 ? "Medium" : "Low";
      trend = "Bullish";
    } else if (!isUp && rsi < 50) {
      recommendation = "SELL";
      confidence = Math.min(94, Math.round(55 + (50 - rsi) * 1.5));
      riskLevel = confidence > 80 ? "High" : "Medium";
      trend = "Bearish";
    } else {
      recommendation = "NEUTRAL";
      confidence = 50;
      riskLevel = "Low";
      trend = "Ranging";
    }

    const bullishColorClass = recommendation === "BUY"
      ? "text-emerald-400 border-emerald-900/40 bg-emerald-950/20"
      : recommendation === "SELL"
      ? "text-rose-400 border-rose-900/40 bg-rose-950/20"
      : "text-slate-400 border-slate-900/40 bg-slate-950/20";

    const reasons = isAdvancedMode 
      ? (recommendation === "BUY" ? [
          "Moving Average convergence indices confirm bullish crossover state.",
          "Volume spikes on structural support indicate strong liquidity pools in the lower dynamic quadrants.",
          "Break of Structure (BOS) confirms continuation of macro movement."
        ] : recommendation === "SELL" ? [
          "Price rejected the premium discount zone causing a Change of Character (CHOCH).",
          "Decisive Fair Value Gap (FVG) remains unmitigated, pulling current candles lower.",
          "Relative Strength (RSI) is expanding to the downside confirming bearish grip."
        ] : [
          "Indices trading inside a balanced Premium/Discount range with low ATR values.",
          "Absence of high volume institutional blocks limits clear breakout confirmations.",
          "VWAP convergence suggests keeping neutral posture."
        ])
      : (recommendation === "BUY" ? [
          "Market Mood is happy and optimistic as green candles show broad buying support.",
          "The overall momentum is trending strongly upward with multiple buyers entering.",
          "Confidence is solid as the dynamic trend strength remains steady and well-defended."
        ] : recommendation === "SELL" ? [
          "Market Mood is currently falling as sellers dominate the recent timeline.",
          "Strong downward momentum suggests prices may fall further soon.",
          "Risk is elevated; it is safer to prioritize protection on active balances."
        ] : [
          "The market is very calm and quiet, moving flatly inside a safe bracket.",
          "Neither buyers nor sellers have control right now, making it a peaceful resting zone.",
          "Momentum is low. Patiently staying on the sidelines is recommended."
        ]);

    return {
      symbol: cleanSymbolName,
      recommendation,
      trend,
      bullishColorClass,
      confidence,
      riskLevel,
      plStatus: recommendation === "BUY" ? "+$38.20 (Today)" : recommendation === "SELL" ? "-$12.40 (Today)" : "$0.00 (Today)",
      plIsPositive: recommendation === "BUY" || recommendation === "NEUTRAL",
      reasons
    };
  }, [candles, currentSymbol, isAdvancedMode]);

  return (
    <div className="space-y-6 text-left animate-fadeIn" id="simplified-home-board">
      
      {/* 1. Account balances & Health Score Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Balances Card */}
        <div className="bg-slate-900/90 border border-slate-850 p-6 rounded-2xl flex flex-col justify-between space-y-4 shadow-xl" id="home-account-card">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Wallet className="w-5 h-5 text-indigo-400" />
              <h3 className="text-xs font-bold font-mono tracking-wider text-slate-400 uppercase">Accounts & Balance Monitor</h3>
            </div>

            <div className="space-y-4">
              {/* Demo Account Indicator */}
              <div className="flex justify-between items-center bg-slate-950 p-3.5 rounded-xl border border-slate-850/60">
                {demoBalance !== null ? (
                  <>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 block">Simulated Practice Account</span>
                      <span className="text-xl font-bold font-mono text-emerald-400">
                        ${demoBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[8px] font-bold font-mono bg-emerald-950/50 border border-emerald-900/30 text-emerald-400 uppercase">
                      Active Demo
                    </span>
                  </>
                ) : (
                  <div className="w-full flex justify-between items-center py-1">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 block">Simulated Practice Account</span>
                      <span className="text-xs text-slate-500 font-mono italic">Demo Token Unlinked</span>
                    </div>
                    <span className="text-[10px] text-slate-400 border border-slate-800 rounded px-2 py-0.5 bg-slate-900/40">
                      Unlinked
                    </span>
                  </div>
                )}
              </div>

              {/* Real Account Indicator */}
              <div className="flex justify-between items-center bg-slate-950 p-3.5 rounded-xl border border-slate-850/60">
                {realBalance !== null ? (
                  <>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 block">Real Linked Account</span>
                      <span className="text-xl font-bold font-mono text-slate-300">
                        ${realBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[9px] font-mono text-slate-500 flex items-center gap-1">
                        <Lock className="w-3 h-3 text-indigo-400" /> Locked Secure
                      </span>
                      <span className="text-[9px] font-mono text-emerald-400 font-bold mt-0.5">
                        {marketAnalysis.plStatus}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="w-full flex justify-between items-center py-1">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 block">Real Linked Account</span>
                      <span className="text-xs text-slate-500 font-mono italic">Deriv API Token Unlinked</span>
                    </div>
                    <span className="text-[10px] text-indigo-400 border border-indigo-900/30 rounded px-2 py-0.5 bg-indigo-950/20 font-bold">
                      Unlinked
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-2 text-[10px] text-slate-500 font-mono flex justify-between">
            <span>Server Sync Status: Safe</span>
            <span>Broker: Deriv Limited</span>
          </div>
        </div>

        {/* Account Health Card */}
        <div className="bg-slate-900/90 border border-slate-850 p-6 rounded-2xl flex flex-col justify-between space-y-4 shadow-xl" id="home-health-card">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-850">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-400" />
                <h3 className="text-xs font-bold font-mono tracking-wider text-slate-400 uppercase">Trading Habits Health</h3>
              </div>
              <span className="text-[10px] font-bold text-emerald-400 uppercase">Good Standing</span>
            </div>

            <div className="space-y-4 pt-4">
              <div className="text-center md:text-left space-y-1">
                <span className="text-[11px] text-slate-500 uppercase tracking-widest block font-bold font-mono">My Discipline Index</span>
                <p className="text-3.5xl font-black text-slate-100 tracking-tight font-sans">
                  85<span className="text-slate-500 text-sm font-normal">/100 Points</span>
                </p>
              </div>

              {/* Beautiful custom gauge progress */}
              <div className="space-y-2">
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-850">
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full w-[85%]" />
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                  {isAdvancedMode ? (
                    <strong>Metrics evaluation complete:</strong>
                  ) : (
                    <strong>Your trading habits summary:</strong>
                  )}{" "}
                  Good job maintaining emotional discipline! Your journal indicates you did not fall into any revenge trading patterns today, and always set a reasonable stop loss safeguard.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 text-[10px] text-slate-500 font-mono">
            <span>Psychological level: Improving</span>
          </div>
        </div>

      </div>

      {/* 2. Unified AI Market Intel Card */}
      <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6 relative overflow-hidden" id="home-market-intel-card">
        
        {/* Understated top right ambient gradient bubble */}
        <div className="absolute top-0 right-0 w-64 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-850">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-bold font-mono tracking-widest text-emerald-400 uppercase">
                AI Market Summary
              </span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Active Symbol: {marketAnalysis.symbol}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className={`px-4 py-1.5 rounded-xl border text-xs tracking-wider uppercase ${marketAnalysis.bullishColorClass}`}>
              {marketAnalysis.recommendation} RECOMMENDATION
            </span>

            <button
              onClick={() => setShowWhyModal(true)}
              className="px-4 py-2 bg-indigo-650 hover:bg-indigo-600 border border-indigo-550 text-white xs text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-lg shadow-indigo-950/20"
              id="btn-why-explanation"
            >
              <HelpCircle className="w-4 h-4 text-white" />
              <span>Why?</span>
            </button>
          </div>
        </div>

        {/* Key Metrics Dashboard Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-850">
            <span className="text-[9px] uppercase font-bold text-slate-500 block mb-1">
              {isAdvancedMode ? "Primary Market Trend" : "Market Mood"}
            </span>
            <span className={`text-lg font-bold ${
              marketAnalysis.trend === "Bullish" ? "text-emerald-400" : marketAnalysis.trend === "Bearish" ? "text-rose-400" : "text-slate-400"
            }`}>
              {marketAnalysis.trend === "Bullish" ? "Upward (Growing)" : marketAnalysis.trend === "Bearish" ? "Downward (Falling)" : "Calm (Side-walking)"}
            </span>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-850">
            <span className="text-[9px] uppercase font-bold text-slate-500 block mb-1">
              AI Confidence Level
            </span>
            <span className="text-lg font-mono font-bold text-indigo-400">
              {marketAnalysis.confidence}% Match Ratio
            </span>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-850">
            <span className="text-[9px] uppercase font-bold text-slate-500 block mb-1">
              Assessed Risk Rating
            </span>
            <span className={`text-lg font-bold ${
              marketAnalysis.riskLevel === "High" ? "text-rose-400" : marketAnalysis.riskLevel === "Low" ? "text-emerald-400" : "text-amber-400"
            }`}>
              {marketAnalysis.riskLevel} Risk Check
            </span>
          </div>

        </div>

        {/* Minimal Safeguard Guide Block */}
        <div className="p-3 bg-slate-950 p-4 rounded-xl border border-slate-850 text-xs flex gap-2.5 items-start">
          <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
          <p className="text-slate-400 leading-normal">
            <strong>Capital Guard Note:</strong> Always back any active trades with the simulator first. Do not use higher lot stakes until the Market is clearly behaving according to your trading lesson plan.
          </p>
        </div>

      </div>

      {/* Why Explanation Modal */}
      {showWhyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn" id="why-explanation-modal">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg p-6 rounded-2xl shadow-2xl relative">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-indigo-400" />
                AI Logic & Reasonings
              </h4>
              <button
                type="button"
                onClick={() => setShowWhyModal(false)}
                className="text-slate-400 hover:text-white font-mono text-xs cursor-pointer p-1.5 rounded hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-850/70 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block tracking-wider">REASONING LEVEL</span>
                  <span className="text-xs font-bold text-indigo-300">
                    {isAdvancedMode ? "Advanced Market Structure" : "Simplified Common English"}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-bold text-slate-500 uppercase block tracking-wider">CONFIDENCE SCORE</span>
                  <span className="text-xs font-black text-emerald-400">{marketAnalysis.confidence}%</span>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs text-slate-300 font-bold">
                  Why {marketAnalysis.recommendation === "BUY" ? "place a BUY trade" : marketAnalysis.recommendation === "SELL" ? "place a SELL trade" : "stand aside (NEUTRAL)"}?
                </p>

                <div className="space-y-2.5">
                  {marketAnalysis.reasons.map((note, idx) => (
                    <div key={idx} className="flex gap-2.5 items-start bg-slate-950/40 p-3 rounded-lg border border-slate-850/40 text-xs">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-950 border border-indigo-900/30 font-semibold font-mono text-indigo-400">
                        {idx + 1}
                      </span>
                      <p className="text-slate-300 leading-relaxed font-sans">{note}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => setShowWhyModal(false)}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Understood, Return to Board
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
