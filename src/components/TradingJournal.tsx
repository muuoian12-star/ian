import React, { useState } from "react";
import { JournalEntry } from "../types";
import { Award, BrainCircuit, Heart, PlusCircle, ShieldAlert, Sparkles, Smile, MessageSquare, AlertCircle } from "lucide-react";

interface TradingJournalProps {
  entries: JournalEntry[];
  onAddEntry: (entry: JournalEntry) => void;
}

export default function TradingJournal({ entries, onAddEntry }: TradingJournalProps) {
  const [symbol, setSymbol] = useState("Volatility 75 Index");
  const [action, setAction] = useState<"BUY" | "SELL">("BUY");
  const [stake, setStake] = useState(10);
  const [outcome, setOutcome] = useState<"WON" | "LOST">("WON");
  const [emotionalState, setEmotionalState] = useState<JournalEntry["emotionalState"]>("CALM");
  const [reasoning, setReasoning] = useState("");

  const [coachReview, setCoachReview] = useState<string | null>(null);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);

  // Handle manual journal entry creation
  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reasoning.trim()) return;

    const newLog: JournalEntry = {
      id: `JRN-${Math.floor(100000 + Math.random() * 900000)}`,
      timestamp: new Date().toISOString(),
      symbol,
      action,
      stake,
      outcome,
      profitPercent: outcome === "WON" ? 95 : -100,
      emotionalState,
      reasoning: reasoning.trim(),
    };

    onAddEntry(newLog);
    setReasoning("");
  };

  // Get professional AI coaching review to prevent losing habits
  const triggerCoachReview = async () => {
    if (entries.length === 0) {
      setCoachError("Please log some trades in the terminal or journal first so the AI Coach can analyze your patterns!");
      return;
    }

    setCoachLoading(true);
    setCoachError(null);
    setCoachReview(null);

    try {
      const res = await fetch("/api/coach-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries }),
      });

      if (!res.ok) {
        throw new Error("Coach analysis failed. Server down.");
      }

      const data = await res.json();
      setCoachReview(data.critique);
    } catch (err: any) {
      setCoachError(err?.message || "Failed to contact AI Coach. Ensure server is active.");
    } finally {
      setCoachLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl" id="deriv-trading-discipline-journal">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-indigo-400" />
            Trading Discipline Journal
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Document your psychology. Let the AI Coach audit your trades to end revenge losses and greed traps.
          </p>
        </div>
        <button
          onClick={triggerCoachReview}
          disabled={coachLoading || entries.length === 0}
          className="bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white px-4 py-2 rounded-xl transition cursor-pointer disabled:bg-slate-800 disabled:text-slate-500"
        >
          {coachLoading ? "Auditing Psychology..." : "Get AI Coach Audit"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-5">
        {/* Left Side: Trade Journal Form */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase">Log Real/Demo Trade Manual</h3>

          <form onSubmit={handleAddLog} className="space-y-3.5 bg-slate-950 p-4 rounded-xl border border-slate-800/60 font-sans">
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Asset Symbol</label>
                <input
                  type="text"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  className="w-full bg-slate-900 text-slate-200 text-xs border border-slate-800 rounded-lg px-2.5 py-2 focus:ring-1 focus:ring-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Action Type</label>
                <select
                  value={action}
                  onChange={(e) => setAction(e.target.value as "BUY" | "SELL")}
                  className="w-full bg-slate-900 text-slate-200 text-xs border border-slate-800 rounded-lg px-2.5 py-2 font-bold"
                >
                  <option value="BUY">BUY</option>
                  <option value="SELL">SELL</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Stake ($)</label>
                <input
                  type="number"
                  value={stake}
                  onChange={(e) => setStake(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-slate-900 text-slate-200 text-xs border border-slate-800 rounded-lg px-2.5 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Outcome</label>
                <select
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value as "WON" | "LOST")}
                  className="w-full bg-slate-900 text-slate-200 text-xs border border-slate-800 rounded-lg px-2.5 py-2 font-semibold"
                >
                  <option value="WON">WON</option>
                  <option value="LOST">LOST</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Mind State</label>
                <select
                  value={emotionalState}
                  onChange={(e) => setEmotionalState(e.target.value as any)}
                  className="w-full bg-slate-900 text-slate-200 text-xs border border-slate-800 rounded-lg px-2.5 py-2 font-semibold text-indigo-400"
                >
                  <option value="CALM">😌 Calm</option>
                  <option value="GREEDY">🤑 Greedy</option>
                  <option value="FOMO">🏃‍♂️ FOMO</option>
                  <option value="ANXIOUS">🥺 Anxious</option>
                  <option value="REVENGE_TRADING">😡 Revenge</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Trade Reasoning & Emotional Ground</label>
              <textarea
                value={reasoning}
                onChange={(e) => setReasoning(e.target.value)}
                placeholder="Why did you enter this? What were you thinking? How did you manage drawdown?"
                rows={2}
                className="w-full bg-slate-900 text-slate-200 text-xs border border-slate-800 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={!reasoning.trim()}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white font-semibold text-xs py-2 rounded-lg transition-colors cursor-pointer"
            >
              Add Journal Trade
            </button>
          </form>
        </div>

        {/* Right Side: AI Discipline Coach & Metrics output */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-indigo-400 tracking-wider uppercase flex items-center gap-1">
            <Sparkles className="w-4 h-4" />
            AI Discipline Coach Clinic
          </h3>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/60 min-h-[12rem] flex flex-col justify-between">
            {coachLoading && (
              <div className="flex-1 flex flex-col items-center justify-center space-y-2 py-8">
                <BrainCircuit className="w-8 h-8 text-indigo-500 animate-spin" />
                <p className="text-[11px] font-mono text-indigo-300">Auditing your emotional states vs loss ratio...</p>
              </div>
            )}

            {coachError && (
              <div className="p-3 bg-red-950/20 border border-red-500/20 text-[11px] text-red-400 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{coachError}</span>
              </div>
            )}

            {!coachLoading && !coachError && !coachReview && (
              <div className="flex-1 flex flex-col justify-center items-center text-center text-slate-500 space-y-2 py-8">
                <Award className="w-8 h-8 text-slate-700" />
                <p className="text-xs">No active psychological audit available.</p>
                <p className="text-[10px] text-slate-600 max-w-xs">
                  Conduct sandbox terminal placements or record manual entries, then click <strong>Get AI Coach Audit</strong>.
                </p>
              </div>
            )}

            {!coachLoading && !coachError && coachReview && (
              <div className="space-y-2 leading-relaxed animate-fadeIn">
                <div className="flex items-center gap-1.5 text-indigo-400 text-xs font-extrabold mb-1">
                  <Heart className="w-4 h-4 text-rose-400 fill-current animate-pulse" />
                  <span>COACH PSYCH-REPORT SUMMARY:</span>
                </div>
                <div className="text-xs text-slate-300 font-sans space-y-2 whitespace-pre-line bg-slate-900 border border-slate-800 p-3 rounded-lg max-h-56 overflow-y-auto">
                  {coachReview}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Trade Log entries list display */}
      <div className="mt-8">
        <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-3.5">Recent Discipline Ledger</h3>
        {entries.length === 0 ? (
          <div className="bg-slate-950 rounded-xl p-6 border border-slate-800 text-center text-xs text-slate-600">
            No logged statements found. Simulated practice executions automatically load logs here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-60 overflow-y-auto split-scroll">
            {entries.map((entry) => (
              <div key={entry.id} className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 space-y-2 text-left">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black text-slate-300">{entry.symbol}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${entry.action === "BUY" ? "bg-emerald-950 text-emerald-400" : "bg-rose-950 text-rose-400"}`}>
                      {entry.action}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 py-1 border-y border-slate-900 font-mono text-[10px]">
                  <div>
                    <span className="text-slate-500 block">Stake:</span>
                    <span className="text-slate-300 font-bold">${entry.stake}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Mind State:</span>
                    <span className="text-indigo-400 font-bold uppercase">{entry.emotionalState}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Outcome:</span>
                    <span className={`font-bold ${entry.outcome === "WON" ? "text-emerald-400" : "text-rose-400"}`}>
                      {entry.outcome}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] text-slate-400 italic line-clamp-2">{entry.reasoning}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
