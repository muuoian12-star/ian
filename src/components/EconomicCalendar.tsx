import React, { useState, useMemo, useEffect } from "react";
import { AlertTriangle, Calendar, Clock, RefreshCw, Sparkles, TrendingUp, Zap, HelpCircle } from "lucide-react";

export interface EconomicEvent {
  id: string;
  timeRemainingMinutes: number; // minutes from now
  title: string;
  impact: "HIGH" | "MEDIUM" | "LOW";
  symbolCategories: string[]; // Volatility, Boom, Crash, Step, Forex
  description: string;
  affectedSymbols: string[]; // "Volatility 75 Index", "Boom 1000 Index", "Step Index", "EURUSD"
  predictedVolatilityShift: string; // e.g., "+35% Spike Risk"
}

interface EconomicCalendarProps {
  currentSymbol: string;
}

export default function EconomicCalendar({ currentSymbol }: EconomicCalendarProps) {
  const [events, setEvents] = useState<EconomicEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  // Mock standard schedule of high impact economic news
  const generateMockEvents = () => {
    return [
      {
        id: "EVT-101",
        timeRemainingMinutes: 12,
        title: "Volatility 75 Multi-node Rebalance",
        impact: "HIGH",
        symbolCategories: ["Volatility"],
        description: "Institutional node re-matching across European liquidity feeds. Expect severe spreads expansion and rapid spikes.",
        affectedSymbols: ["Volatility 75 Index", "Volatility 75 (1s) Index"],
        predictedVolatilityShift: "+45% Spike Surge"
      },
      {
        id: "EVT-102",
        timeRemainingMinutes: 18,
        title: "Step Index Spread Convergence Event",
        impact: "HIGH",
        symbolCategories: ["Step"],
        description: "Automatic algorithm depth correction. Grid step intervals might experience momentary jumps.",
        affectedSymbols: ["Step Index"],
        predictedVolatilityShift: "+25% Spread Lock"
      },
      {
        id: "EVT-103",
        timeRemainingMinutes: 24,
        title: "Boom 1000 Feed Calibration Phase",
        impact: "HIGH",
        symbolCategories: ["Boom"],
        description: "Sudden spike probability threshold reset. Crash protection thresholds could witness unpredictable spikes.",
        affectedSymbols: ["Boom 1000 Index"],
        predictedVolatilityShift: "+60% Spike Density"
      },
      {
        id: "EVT-104",
        timeRemainingMinutes: 45,
        title: "Volatility 10 Micro-Price Cleans",
        impact: "MEDIUM",
        symbolCategories: ["Volatility"],
        description: "Periodic database indexing of tick ranges. Normal trading environment with slight latency indicators.",
        affectedSymbols: ["Volatility 10 Index"],
        predictedVolatilityShift: "+10% Spread Range"
      },
      {
        id: "EVT-105",
        timeRemainingMinutes: 52,
        title: "Federal Reserve Member Speech (Forex Core)",
        impact: "HIGH",
        symbolCategories: ["Forex"],
        description: "Remarks on international monetary frameworks. Traditional indicators will experience heavy trends swing.",
        affectedSymbols: ["EURUSD", "GBPUSD", "AUDUSD"],
        predictedVolatilityShift: "+30% Forex Velocity"
      },
      {
        id: "EVT-106",
        timeRemainingMinutes: 5,
        title: "Crash 500 Market Liquidity Shift",
        impact: "HIGH",
        symbolCategories: ["Crash"],
        description: "Sudden buyer depletion block detected. Severe crash probability surge is active for short periods.",
        affectedSymbols: ["Crash 500 Index"],
        predictedVolatilityShift: "+75% Crash Likelihood"
      }
    ] as EconomicEvent[];
  };

  useEffect(() => {
    setEvents(generateMockEvents());
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      // Dynamic shift of times for interactivity
      setEvents(prev => 
        prev.map(e => {
          let nextTime = e.timeRemainingMinutes - Math.floor(Math.random() * 3);
          if (nextTime <= 0) nextTime = Math.floor(Math.random() * 50) + 10; // wrap around
          return { ...e, timeRemainingMinutes: nextTime };
        })
      );
      setLastRefreshed(new Date());
      setLoading(false);
    }, 600);
  };

  // Find active warning event (where affectedSymbols contains currentSymbol, it is HIGH impact, and timeRemainingMinutes <= 30)
  const incomingWarningEvent = useMemo(() => {
    return events.find(e => 
      e.impact === "HIGH" && 
      e.timeRemainingMinutes <= 30 &&
      e.affectedSymbols.some(sym => currentSymbol.toLowerCase().includes(sym.toLowerCase()) || sym.toLowerCase().includes(currentSymbol.toLowerCase()))
    );
  }, [events, currentSymbol]);

  return (
    <div className="space-y-4" id="economic-calendar-widget-core">
      
      {/* Dynamic Warning Alert Banner if threat exists (Next 30 mins, High Impact) */}
      {incomingWarningEvent && (
        <div className="bg-rose-950/45 border border-rose-500/35 p-4 rounded-xl flex items-start gap-3 animate-pulse text-left">
          <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-rose-400 uppercase tracking-widest block font-mono">
              💥 IMMEDIATE HIGH-IMPACT RISK DETECTED IN NEXT 30 MINS
            </span>
            <p className="text-xs text-white font-bold">
              Upcoming Event: {incomingWarningEvent.title} in {incomingWarningEvent.timeRemainingMinutes} Minutes!
            </p>
            <p className="text-[10.5px] text-rose-300 leading-relaxed font-sans font-medium">
              We identified an institutional economic trigger matching your currently active market symbol (**{currentSymbol}**). {incomingWarningEvent.description} **Expected Volatility: {incomingWarningEvent.predictedVolatilityShift}**. It is strongly advised to close floating contracts or widen Risk Guardian stop limits.
            </p>
          </div>
        </div>
      )}

      {/* Main Economic Calendar Widget */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl text-left">
        
        <div className="flex justify-between items-center pb-3 border-b border-slate-800">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4.5 h-4.5 text-indigo-400" />
            <div>
              <h3 className="text-xs font-black text-slate-100 uppercase tracking-wider">High-Impact Economic Calendar</h3>
              <span className="text-[9px] text-slate-500 font-mono">Mock feeds reflecting Deriv synthetic nodes & Forex news</span>
            </div>
          </div>
          
          <button 
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="p-1 px-2.5 bg-slate-950 hover:bg-slate-850 text-slate-400 rounded-lg text-[10px] font-mono transition flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? "Fetching..." : "Refresh"}</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-400 leading-relaxed mt-3 mb-4">
          Real traders do not operate in a vacuum. Major automated node shifts or real macroeconomic announcements (like US Interest Decisions) introduce erratic slippage. Our Calendar alerts you automatically before trades can slide.
        </p>

        {/* Timelines list */}
        <div className="space-y-2.5 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
          {events.length === 0 ? (
            <p className="text-xs text-slate-500 italic text-center py-6">No scheduled economic triggers at this hour.</p>
          ) : (
            events.map((evt) => {
              const isHigh = evt.impact === "HIGH";
              const isWarningActive = evt.timeRemainingMinutes <= 30 && isHigh;

              return (
                <div 
                  key={evt.id} 
                  className={`p-3 rounded-xl border text-xs transition-colors flex items-start justify-between gap-3 ${
                    isWarningActive 
                      ? "bg-rose-950/20 border-rose-900/35" 
                      : isHigh 
                      ? "bg-slate-950/80 border-slate-850 hover:border-slate-800" 
                      : "bg-slate-950/40 border-slate-900 text-slate-400"
                  }`}
                >
                  <div className="space-y-1 w-full text-left">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold tracking-widest ${
                        isHigh ? "bg-rose-950 text-rose-400 border border-rose-900/40" : "bg-slate-900 text-slate-400"
                      }`}>
                        {evt.impact}
                      </span>
                      <span className="text-slate-300 font-bold block">{evt.title}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal font-sans font-medium">{evt.description}</p>
                    <div className="flex items-center gap-2 pt-1 font-mono text-[9px] text-slate-500">
                      <span>Affected Core: {evt.affectedSymbols.join(", ")}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex flex-col justify-between h-full space-y-1.5">
                    <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-indigo-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{evt.timeRemainingMinutes}m</span>
                    </div>
                    <span className="text-[9px] uppercase font-mono font-black text-rose-400 bg-rose-950/40 px-1.5 rounded self-end">
                      {evt.predictedVolatilityShift}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-3 text-[9.5px] text-slate-500 flex justify-between font-mono bg-slate-950/30 p-2 rounded-lg border border-slate-900">
          <span>Updates continuous relative to stream cycles</span>
          <span>Last: {lastRefreshed.toLocaleTimeString()}</span>
        </div>

      </div>

    </div>
  );
}
