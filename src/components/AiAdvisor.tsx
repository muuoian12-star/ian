import React, { useState } from "react";
import { AiAnalysisResult, Candlestick } from "../types";
import { Cpu, ShieldAlert, Sparkles, Sliders, ArrowUpRight, ArrowDownRight, Compass, RefreshCw, CircleAlert } from "lucide-react";

interface AiAdvisorProps {
  candles: Candlestick[];
  currentSymbol: string;
  currentInterval: number;
}

export default function AiAdvisor({ candles, currentSymbol, currentInterval }: AiAdvisorProps) {
  const [analysis, setAnalysis] = useState<AiAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Trigger server side Gemini API analytical calculation
  const triggerAnalysis = async () => {
    if (candles.length < 10) {
      setError("Insufficient tick or candle history data. Please await at least 10 candles in the stream.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // Collect last 30 closes, last RSI levels
      const closePrices = candles.map((c) => c.close);
      const rsiValues = candles.map((c) => (c as any).rsi ?? 50);
      const macdValues = candles.map((c) => ({
        macd: (c as any).macdLine ?? 0,
        signal: (c as any).signalLine ?? 0,
        histogram: (c as any).macdHistogram ?? 0,
      })).slice(-20);

      const payload = {
        symbol: currentSymbol,
        interval: `${currentInterval / 60}m`,
        prices: closePrices.slice(-40),
        rsi: rsiValues.slice(-20),
        macd: macdValues,
        indicators: {
          sma20: (candles[candles.length - 1] as any).sma20,
          sma50: (candles[candles.length - 1] as any).sma50,
          bbUpper: (candles[candles.length - 1] as any).bbUpper,
          bbLower: (candles[candles.length - 1] as any).bbLower,
        },
      };

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Analysis failed. Server returned non-200 code.");
      }

      const data = await res.json();
      setAnalysis(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Internal Server connection error. Ensure backend server is booted.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl" id="deriv-ai-analyzer-panel">
      {/* Dynamic Selector Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
          <h2 className="text-lg font-bold text-slate-100">AI Intelligence Core</h2>
        </div>
        <button
          onClick={triggerAnalysis}
          disabled={loading || candles.length === 0}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white px-3.5 py-1.8 rounded-lg transition disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Cpu className="w-3.5 h-3.5" />
              <span>Ask Intelligence Bot</span>
            </>
          )}
        </button>
      </div>

      {loading && (
        <div className="py-12 flex flex-col items-center justify-center space-y-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-4 border-indigo-900/50 border-t-indigo-500 animate-spin" />
            <Sparkles className="w-5 h-5 text-indigo-400 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="text-center font-mono space-y-1">
            <p className="text-xs text-indigo-300 font-bold uppercase tracking-wider">Algorithmic scanning in progress</p>
            <p className="text-[10px] text-slate-500">Checking price action velocity and candle momentum indicators...</p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-950/40 border border-red-500/20 text-red-400 text-xs rounded-xl mt-4 space-y-2">
          <div className="flex items-center gap-1.5 font-bold">
            <CircleAlert className="w-4 h-4" />
            <span>Telemetry Issue</span>
          </div>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && !analysis && (
        <div className="py-12 text-center text-slate-500 space-y-3">
          <Compass className="w-10 h-10 mx-auto text-slate-700 animate-bounce" />
          <p className="text-xs max-w-md mx-auto">
            Ready to perform a premium technical appraisal. Click <strong>Ask Intelligence Bot</strong> above to send current price streams & indicators to Gemini.
          </p>
          <div className="text-[10px] bg-slate-950 p-2.5 rounded-lg max-w-sm mx-auto text-amber-500 border border-amber-500/10">
            <strong>Pro Tip:</strong> Link your balance and watch price trends for a couple of minutes first to enrich active candle history!
          </div>
        </div>
      )}

      {!loading && !error && analysis && (
        <div className="mt-5 space-y-6 animate-fadeIn">
          {/* Signal Header Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800/60">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 tracking-wider uppercase font-semibold">Consensus Signal</span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`text-sm font-bold px-3 py-1 rounded-full ${
                    analysis.action === "BUY"
                      ? "bg-emerald-950/55 text-emerald-400 border border-emerald-500/30"
                      : analysis.action === "SELL"
                      ? "bg-rose-950/55 text-rose-400 border border-rose-500/30"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {analysis.action}
                </span>
                {analysis.action === "BUY" ? (
                  <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                ) : analysis.action === "SELL" ? (
                  <ArrowDownRight className="w-4 h-4 text-rose-400" />
                ) : null}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 tracking-wider uppercase font-semibold">Trend & Strength</span>
              <p className="text-xs text-slate-200 font-bold">
                {analysis.trendState} <span className="text-slate-400 font-normal">({analysis.trendStrength})</span>
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 tracking-wider uppercase font-semibold">AI Confidence Points</span>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div
                    className={`h-full rounded-full ${analysis.confidence >= 75 ? "bg-emerald-500" : analysis.confidence >= 50 ? "bg-amber-500" : "bg-red-500"}`}
                    style={{ width: `${analysis.confidence}%` }}
                  />
                </div>
                <span className="font-mono text-xs font-bold text-slate-300">{analysis.confidence}%</span>
              </div>
            </div>
          </div>

          {/* Targets Block */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800/50">
              <span className="text-[9px] text-slate-500 font-sans block mb-0.5">Ideal Entry</span>
              <span className="font-mono text-xs font-extrabold text-slate-200">
                {analysis.entryPrice.toLocaleString(undefined, { maximumFractionDigits: 5 })}
              </span>
            </div>
            <div className="bg-emerald-950/20 p-3 rounded-lg border border-emerald-900/20 text-emerald-400/90">
              <span className="text-[9px] text-slate-500 font-sans block mb-0.5">Conservative TP1</span>
              <span className="font-mono text-xs font-extrabold">
                {analysis.takeProfit1.toLocaleString(undefined, { maximumFractionDigits: 5 })}
              </span>
            </div>
            <div className="bg-emerald-950/20 p-3 rounded-lg border border-emerald-900/20 text-emerald-400/90">
              <span className="text-[9px] text-slate-500 font-sans block mb-0.5">Aggressive TP2</span>
              <span className="font-mono text-xs font-extrabold">
                {analysis.takeProfit2.toLocaleString(undefined, { maximumFractionDigits: 5 })}
              </span>
            </div>
            <div className="bg-rose-950/20 p-3 rounded-lg border border-rose-900/20 text-rose-400/90">
              <span className="text-[9px] text-slate-500 font-sans block mb-0.5">Logical Stop Loss</span>
              <span className="font-mono text-xs font-extrabold">
                {analysis.stopLoss.toLocaleString(undefined, { maximumFractionDigits: 5 })}
              </span>
            </div>
          </div>

          {/* CRITICAL SURVIVOR WARNING BOX (to prevent losing trades) */}
          <div className="p-4 bg-amber-950/30 border border-amber-500/25 rounded-xl text-amber-300 relative overflow-hidden">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 flex-shrink-0 text-amber-500 mt-0.5" />
              <div className="space-y-1">
                <span className="text-xs font-black tracking-wider uppercase block text-amber-400">
                  CRITICAL SURVIVOR SAFEGUARD (Must Read)
                </span>
                <p className="text-xs leading-relaxed text-amber-200/90 font-medium font-sans">
                  {analysis.derivTrapWarning}
                </p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-transparent to-amber-500/5 rotate-45 pointer-events-none" />
          </div>

          {/* Technical Summary explanation */}
          <div className="space-y-2">
            <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase block">Technical Assessment</span>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-4 rounded-xl border border-slate-800/40">
              {analysis.technicalSummary}
            </p>
          </div>

          {/* Multi-Timeframe AI */}
          {analysis.multiTimeframeAnalysis && (
            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase block">Multi-Timeframe Sentiment AI</span>
              <div className="grid grid-cols-5 gap-2">
                {(["m1", "m5", "m15", "h1", "h4"] as const).map((tf) => {
                  const state = analysis.multiTimeframeAnalysis?.[tf] || "Neutral";
                  const isBull = state.toLowerCase().includes("bull");
                  const isBear = state.toLowerCase().includes("bear");
                  const colorClass = isBull 
                    ? "bg-emerald-950/40 text-emerald-400 border border-emerald-500/20" 
                    : isBear 
                    ? "bg-rose-950/40 text-rose-400 border border-rose-500/20" 
                    : "bg-slate-950/50 text-slate-400 border border-slate-800";
                  return (
                    <div key={tf} className={`p-2.5 rounded-xl text-center border font-mono text-[10px] ${colorClass}`}>
                      <span className="block font-sans font-bold uppercase tracking-wider text-[9px] text-slate-500 mb-1">{tf}</span>
                      <span className="font-extrabold">{state}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pattern Recognition AI */}
          {analysis.detectedPatterns && analysis.detectedPatterns.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase block">AI Chart Pattern Recognition</span>
              <div className="space-y-1.5">
                {analysis.detectedPatterns.map((pat, idx) => {
                  const isBullish = pat.expectedMovement.toLowerCase().includes("bull");
                  const isBearish = pat.expectedMovement.toLowerCase().includes("bear");
                  return (
                    <div key={idx} className="flex justify-between items-center bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${isBullish ? "bg-emerald-400 scale-110" : isBearish ? "bg-rose-500 animate-pulse" : "bg-slate-500"}`} />
                        <div>
                          <p className="text-xs font-bold text-slate-200">{pat.detectedPattern}</p>
                          <p className="text-[9px] text-slate-500">Expected: {pat.expectedMovement}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-950/30 border border-indigo-900/20 px-2 py-0.5 rounded">
                          {pat.probability}% Probability
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Smart Money Concepts Structure Engine */}
          {analysis.smcAnalysis && (
            <div className="space-y-3 p-4 bg-slate-950/40 border border-slate-800 rounded-2xl relative">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800/50">
                <span className="text-[10px] text-indigo-400 font-bold tracking-wider uppercase">Smart Money Structure (SMC)</span>
                <span className={`text-[9px] font-black px-2 py-0.5 rounded font-mono border ${
                  analysis.smcAnalysis.premiumDiscount === "DISCOUNT" 
                    ? "bg-emerald-950/40 text-emerald-400 border-emerald-500/20" 
                    : analysis.smcAnalysis.premiumDiscount === "PREMIUM" 
                    ? "bg-rose-950/40 text-rose-400 border-rose-500/20" 
                    : "bg-slate-900 text-slate-400 border-slate-800"
                }`}>
                  {analysis.smcAnalysis.premiumDiscount} ZONE
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-left">
                {/* Order Blocks */}
                <div className="space-y-1.5">
                  <span className="text-[9px] text-slate-500 font-bold block">OBs (Order Blocks)</span>
                  <div className="space-y-1 max-h-24 overflow-y-auto split-scroll">
                    {analysis.smcAnalysis.orderBlocks.slice(0, 3).map((ob, idx) => (
                      <div key={idx} className="bg-slate-950 px-2 py-1 rounded text-[10px] flex justify-between font-mono gap-1 border border-slate-900">
                        <span className={ob.type === "BULLISH" ? "text-emerald-500" : "text-rose-500"}>
                          {ob.type === "BULLISH" ? "🟢 OB" : "🔴 OB"}
                        </span>
                        <span className="text-slate-300 font-bold">${ob.price.toFixed(2)}</span>
                        <span className="text-slate-500 text-[8px]">{ob.testState}</span>
                      </div>
                    ))}
                    {analysis.smcAnalysis.orderBlocks.length === 0 && (
                      <span className="text-[9px] text-slate-600 block">No local OB blocks spotted</span>
                    )}
                  </div>
                </div>

                {/* Fair Value Gaps */}
                <div className="space-y-1.5">
                  <span className="text-[9px] text-slate-500 font-bold block">FVGs (Fair Value Gaps)</span>
                  <div className="space-y-1 max-h-24 overflow-y-auto split-scroll">
                    {analysis.smcAnalysis.fvgs.slice(0, 3).map((fvg, idx) => (
                      <div key={idx} className="bg-slate-950 px-2 py-1 rounded text-[10px] flex flex-col font-mono text-[9px] border border-slate-900">
                        <div className="flex justify-between items-center">
                          <span className={fvg.type === "BULLISH" ? "text-emerald-500" : "text-rose-500"}>
                            {fvg.type === "BULLISH" ? "📈 Bull FVG" : "📉 Bear FVG"}
                          </span>
                        </div>
                        <span className="text-slate-400 text-[9px]">${fvg.bottom.toFixed(1)} - ${fvg.top.toFixed(1)}</span>
                      </div>
                    ))}
                    {analysis.smcAnalysis.fvgs.length === 0 && (
                      <span className="text-[9px] text-slate-600 block">No active FVGs in window</span>
                    )}
                  </div>
                </div>
              </div>

              {/* BOS & CHOCH events log */}
              {(analysis.smcAnalysis.bos.length > 0 || analysis.smcAnalysis.choch.length > 0) && (
                <div className="border-t border-slate-900 pt-2 grid grid-cols-2 gap-2 text-[9px] font-mono text-slate-500">
                  <div>
                    <span className="text-[8px] text-slate-500 uppercase font-black block mb-1">Market Structures</span>
                    {analysis.smcAnalysis.bos.slice(0, 2).map((b, i) => (
                      <span key={i} className="block text-indigo-400">⚡ BOS @ ${b.price.toFixed(1)} ({b.type})</span>
                    ))}
                  </div>
                  <div>
                    <span className="text-[8px] text-slate-500 uppercase font-black block mb-1">Character Shifts</span>
                    {analysis.smcAnalysis.choch.slice(0, 2).map((c, i) => (
                      <span key={i} className="block text-amber-500">🔥 CHOCH @ ${c.price.toFixed(1)} ({c.type})</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Support and Resistance bands */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-left">
              <span className="text-[10px] text-emerald-400 font-bold block mb-1">Key Supports</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {analysis.supportLevels.map((lvl) => (
                  <span key={lvl} className="bg-slate-900 font-mono text-[10px] px-2 py-1 rounded text-emerald-300 border border-slate-800">
                    {lvl.toFixed(2)}
                  </span>
                ))}
              </div>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-left">
              <span className="text-[10px] text-rose-400 font-bold block mb-1">Key Resistances</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {analysis.resistanceLevels.map((lvl) => (
                  <span key={lvl} className="bg-slate-900 font-mono text-[10px] px-2 py-1 rounded text-rose-300 border border-slate-800">
                    {lvl.toFixed(2)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
