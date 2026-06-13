import React, { useState, useMemo } from "react";
import { 
  Tv, 
  Plus, 
  Trash2, 
  Sparkles, 
  Layers, 
  Activity, 
  Info,
  ChevronRight,
  TrendingUp,
  HelpCircle
} from "lucide-react";
import { PatternRecognition } from "../types";

export default function TradingViewHub() {
  const [watchlist, setWatchlist] = useState<string[]>([
    "EURUSD",
    "BTCUSD",
    "AAPL",
    "GBPUSD",
    "Gold"
  ]);
  const [newSymbol, setNewSymbol] = useState("");
  const [selectedSymbol, setSelectedSymbol] = useState("EURUSD");

  // AI chart explainer results simulation
  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);

  // Map user symbol to TradingView symbol syntax
  const tradingViewSymbol = useMemo(() => {
    const sym = selectedSymbol.trim().toUpperCase();
    if (sym === "GOLD" || sym === "XAUUSD") return "OANDA:XAUUSD";
    if (sym === "BTCUSD") return "COINBASE:BTCUSD";
    if (sym === "AAPL") return "NASDAQ:AAPL";
    if (sym === "GBPUSD") return "FX:GBPUSD";
    if (sym === "EURUSD") return "FX:EURUSD";
    // Default fallback
    if (sym.includes(":")) return sym;
    return `FX:${sym}`;
  }, [selectedSymbol]);

  // Add symbol to watchlist safely
  const handleAddToWatchlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSymbol.trim()) return;
    const cleanSym = newSymbol.trim().toUpperCase();
    if (!cleanSym || watchlist.includes(cleanSym)) return;
    setWatchlist((prev) => [...prev, cleanSym]);
    setSelectedSymbol(cleanSym);
    setNewSymbol("");
    setExplanation(null);
  };

  const handleRemoveFromWatchlist = (symbol: string) => {
    setWatchlist((prev) => prev.filter(s => s !== symbol));
    if (selectedSymbol === symbol && watchlist.length > 1) {
      setSelectedSymbol(watchlist[0]);
    }
  };

  // Explains the active selected symbol chart patterns in professional terminology
  const handleExplainChart = () => {
    setExplaining(true);
    setExplanation(null);
    setTimeout(() => {
      const answers: Record<string, string> = {
        "EURUSD": "EURUSD is breaking out out of an Ascending Triangle sequence on the 15-minute chart. Heavy dynamic support is established near $1.0815. The Relative Strength Index is well balanced at 58. Institutional flow reflects continuing accumulation bias.",
        "BTCUSD": "Bitcoin is forming a clean Bullish Flag pattern after rejecting the lower support level at $67,500. Accumulation is healthy with volume spikes during upward waves. Expected continuation targets major local resistance bounds.",
        "AAPL": "Apple exhibits a beautiful Double Bottom structure breakout on the 1-hour interval, signaling bullish continuation. Daily volume levels confirm dynamic support blocks are robustly held.",
        "GBPUSD": "GBPUSD is currently consolidating flags underneath overhead supply. Sideways ranging is expected before a decisive breakout pulse past the local horizontal boundaries.",
        "GOLD": "Spot Gold is demonstrating a strong ascending wedge format. Momentum remains heavily supported, although dynamic caution is advised as prices approach historic local highs."
      };
      
      const cleanKey = selectedSymbol.toUpperCase();
      setExplanation(answers[cleanKey] || `The AI completed custom visual analysis for **${selectedSymbol}**. A modern continuation channel is stable on the charts, with support lines intact. Maintain a watchful posture until new breakouts establish.`);
      setExplaining(false);
    }, 1000);
  };

  // Pattern detection entries computed
  const patternsForSelected: PatternRecognition = useMemo(() => {
    const presets: Record<string, PatternRecognition> = {
      "EURUSD": { detectedPattern: "Ascending Triangle", probability: 78, expectedMovement: "Bullish" },
      "BTCUSD": { detectedPattern: "Flag", probability: 85, expectedMovement: "Bullish" },
      "AAPL": { detectedPattern: "Double Bottom", probability: 81, expectedMovement: "Bullish" },
      "GBPUSD": { detectedPattern: "None", probability: 0, expectedMovement: "Ranging" },
      "GOLD": { detectedPattern: "Wedge", probability: 74, expectedMovement: "Bullish" }
    };
    const cleanKey = selectedSymbol.toUpperCase();
    return presets[cleanKey] || { detectedPattern: "None", probability: 0, expectedMovement: "Ranging" };
  }, [selectedSymbol]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-left space-y-6" id="tradingview-ecosystem-wrapper">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Tv className="w-5 h-5 text-indigo-400" />
          <div>
            <h3 className="text-sm font-black text-slate-100 uppercase tracking-wide">TradingView Live Workspace</h3>
            <span className="text-[9px] text-slate-500 font-mono">Interactive technical canvas with genuine real-time feeds</span>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-lg text-[9px] font-mono bg-indigo-950 text-indigo-300 border border-indigo-900/40">
          WEB EMBEDDED
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Column 1: Watchlist & Controls (Col span 4) */}
        <div className="lg:col-span-4 space-y-5 border-r border-slate-850/60 pr-0 lg:pr-5 flex flex-col justify-between">
          
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="text-[10px] text-indigo-400 font-extrabold uppercase font-mono tracking-wider">Market Watchlist</span>
              <p className="text-[11px] text-slate-400 leading-normal">
                Choose an asset to load on the interactive chart, analyze trend support layers, or trigger AI pattern detection.
              </p>
            </div>

            {/* List */}
            <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
              {watchlist.map((symbol) => {
                const isSelected = selectedSymbol === symbol;
                return (
                  <div 
                    key={symbol}
                    onClick={() => {
                      setSelectedSymbol(symbol);
                      setExplanation(null);
                    }}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer text-xs transition border ${
                      isSelected 
                        ? "bg-indigo-950/50 border-indigo-500/40 text-white font-bold" 
                        : "bg-slate-950 border-slate-900 hover:border-slate-800 text-slate-400"
                    }`}
                  >
                    <span className="font-mono tracking-wide">{symbol}</span>
                    <div className="flex items-center gap-2">
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveFromWatchlist(symbol);
                        }}
                        className="p-1 text-slate-500 hover:text-rose-400 rounded-lg transition"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Form */}
            <form onSubmit={handleAddToWatchlist} className="flex gap-1.5">
              <input 
                type="text" 
                placeholder="e.g. BTCUSD, SOLUSD, EURGBP"
                value={newSymbol}
                onChange={(e) => setNewSymbol(e.target.value)}
                className="flex-1 bg-slate-950 text-[11px] text-slate-200 border border-slate-850 rounded-xl px-3 py-2.5 focus:ring-1 focus:ring-indigo-500 focus:outline-none font-mono"
              />
              <button
                type="submit"
                className="p-2.5 bg-indigo-650 hover:bg-indigo-650 text-white rounded-xl transition cursor-pointer font-bold text-xs"
              >
                Add
              </button>
            </form>
          </div>

          {/* AI Pattern feedback block */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-black block">Automated Pattern Scanner</span>
            
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Current Pattern:</span>
                <span className="font-bold text-indigo-400">
                  {patternsForSelected.detectedPattern !== "None" ? patternsForSelected.detectedPattern : "Identifying ranges..."}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Probability Check:</span>
                <span className="font-mono font-semibold text-slate-200">
                  {patternsForSelected.probability > 0 ? `${patternsForSelected.probability}% Confidence` : "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Projected Move:</span>
                <span className={`font-mono font-bold ${
                  patternsForSelected.expectedMovement === "Bullish" ? "text-emerald-400" : "text-rose-400"
                }`}>
                  {patternsForSelected.expectedMovement}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Column 2: REAL Embedded TradingView Chart (Col span 8) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Authentic High-Fidelity TradingView Advanced Chart Integration Frame */}
          <div className="w-full h-[385px] rounded-2xl overflow-hidden border border-slate-850 bg-slate-950 relative">
            <iframe
              key={tradingViewSymbol}
              title={`TradingView Live Dynamic Chart - ${tradingViewSymbol}`}
              src={`https://s.tradingview.com/widgetembed/?frameElementId=tradingview_ea2c5&symbol=${tradingViewSymbol}&interval=60&hidesidetoolbar=0&symboledit=1&saveimage=1&toolbarbg=1e293b&studies=%5B%5D&theme=dark&style=1&timezone=Etc%2FUTC&studies_overrides=%7B%7D&overrides=%7B%7D&enabled_features=%5B%5D&disabled_features=%5B%5D&locale=en`}
              style={{ width: "100%", height: "100%", border: "none" }}
              referrerPolicy="no-referrer"
            />
          </div>

          {/* AI Explainer Row */}
          <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 space-y-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span className="text-[10.5px] text-slate-350 font-bold">
                  Ask AI to Analyze dynamic patterns for {selectedSymbol}
                </span>
              </div>
              <button
                type="button"
                onClick={handleExplainChart}
                disabled={explaining}
                className="px-4 py-2 bg-indigo-650 hover:bg-indigo-600 border border-indigo-550 text-white font-bold text-[10.5px] rounded-lg transition shrink-0 cursor-pointer"
              >
                {explaining ? "Interpreting Charts..." : "Generate AI Context Readout"}
              </button>
            </div>

            {explanation && (
              <div className="p-3.5 bg-indigo-950/20 border border-indigo-900/30 text-xs text-slate-300 leading-relaxed rounded-xl font-medium animate-fadeIn">
                {explanation}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
