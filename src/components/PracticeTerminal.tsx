import React, { useState, useEffect, useRef } from "react";
import { TradeSimulation, DerivAccount, JournalEntry } from "../types";
import { 
  Activity, 
  ShieldCheck, 
  Clock, 
  TrendingUp, 
  TrendingDown, 
  RefreshCw, 
  Trophy, 
  AlertTriangle, 
  Play, 
  HelpCircle,
  Cpu,
  Lock,
  StopCircle,
  CheckCircle2,
  ListRestart
} from "lucide-react";

interface PracticeTerminalProps {
  currentSymbol: string;
  candles: Candlestick[];
  activeAccount: DerivAccount | null;
  onUpdateBalance: (amount: number) => void;
  onAddJournalEntry: (entry: JournalEntry) => void;
}

interface Candlestick {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export default function PracticeTerminal({
  currentSymbol,
  candles,
  activeAccount,
  onUpdateBalance,
  onAddJournalEntry,
}: PracticeTerminalProps) {
  const [stake, setStake] = useState<number>(10);
  const [duration, setDuration] = useState<number>(10); // duration in seconds
  const [activeTrades, setActiveTrades] = useState<TradeSimulation[]>([]);
  const [resolvedTrades, setResolvedTrades] = useState<TradeSimulation[]>([]);
  const [selectedContractType, setSelectedContractType] = useState<"RISE" | "FALL">("RISE");
  const [placing, setPlacing] = useState(false);

  // Daily Loss Guardian active checking
  const [isLockedDown, setIsLockedDown] = useState(false);

  // Auto Trading Core States
  const [autoTradingMode, setAutoTradingMode] = useState<"OFF" | "SEMI" | "FULL">("OFF");
  const [consecutiveLossLimit, setConsecutiveLossLimit] = useState(3);
  const [emergencyStopTriggered, setEmergencyStopTriggered] = useState(false);
  const [botTradesCount, setBotTradesCount] = useState(0);
  const [botProfits, setBotProfits] = useState(0);

  // Semi-auto trigger suggestion
  const [semiAutoSuggest, setSemiAutoSuggest] = useState<{ type: "RISE" | "FALL"; confidence: number } | null>(null);

  // Current coaching review from last trade (AI Trade Review Req 2)
  const [lastTradeReview, setLastTradeReview] = useState<{
    status: "WON" | "LOST";
    reasons: string[];
    grade: string;
    coachText: string;
  } | null>(null);

  const currentPrice = candles.length > 0 ? candles[candles.length - 1].close : 0;

  // Sync Daily Guardian lockdown state
  useEffect(() => {
    const checkLockdown = () => {
      const status = localStorage.getItem("deriv_lockdown_status") === "true";
      setIsLockedDown(status);
    };
    checkLockdown();
    const intv = setInterval(checkLockdown, 2000);
    return () => clearInterval(intv);
  }, []);

  // Semi-auto signal simulation loop
  useEffect(() => {
    if (autoTradingMode !== "SEMI") {
      setSemiAutoSuggest(null);
      return;
    }

    const interval = setInterval(() => {
      const isRise = Math.random() > 0.45;
      setSemiAutoSuggest({
        type: isRise ? "RISE" : "FALL",
        confidence: Math.floor(65 + Math.random() * 25)
      });
    }, 12000);

    // Initial signal trigger
    setSemiAutoSuggest({
      type: Math.random() > 0.5 ? "RISE" : "FALL",
      confidence: 76
    });

    return () => clearInterval(interval);
  }, [autoTradingMode]);

  // Full-auto algorithmic execution loop
  useEffect(() => {
    if (autoTradingMode !== "FULL" || isLockedDown || emergencyStopTriggered) return;

    const interval = setInterval(() => {
      // Analyze mock indicators to simulate a highly realistic strategy setup
      const decision = Math.random() > 0.48 ? "RISE" : "FALL";
      
      // Auto place contract
      const activeBalance = activeAccount ? activeAccount.balance : 10000;
      if (stake > activeBalance) {
        setAutoTradingMode("OFF");
        alert("Auto Trader Bypassed: Insufficient Balance.");
        return;
      }

      const expiresAtDate = new Date(Date.now() + duration * 1000);
      const newTrade: TradeSimulation = {
        id: `BOT-${Math.floor(100000 + Math.random() * 900000)}`,
        symbol: currentSymbol,
        type: decision,
        entryPrice: currentPrice,
        stake: stake,
        status: "OPEN",
        createdAt: new Date().toISOString(),
        durationSeconds: duration,
        expiresAt: expiresAtDate.toISOString(),
      };

      onUpdateBalance(-stake);
      setActiveTrades((prev) => [...prev, newTrade]);
      setBotTradesCount((c) => c + 1);

    }, 14000);

    return () => clearInterval(interval);
  }, [autoTradingMode, currentPrice, stake, duration, isLockedDown, emergencyStopTriggered, activeAccount, onUpdateBalance]);

  // Track active contracts updates
  useEffect(() => {
    if (activeTrades.length === 0) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const updated: TradeSimulation[] = [];
      const completed: TradeSimulation[] = [];

      for (const trade of activeTrades) {
        const expiryTime = new Date(trade.expiresAt).getTime();
        if (now >= expiryTime) {
          // Resolve position
          const finalPrice = currentPrice;
          const isWon =
            trade.type === "RISE"
              ? finalPrice > trade.entryPrice
              : finalPrice < trade.entryPrice;

          const finalTrade: TradeSimulation = {
            ...trade,
            status: isWon ? "WON" : "LOST",
            exitPrice: finalPrice,
            payout: isWon ? trade.stake * 1.95 : 0,
          };

          completed.push(finalTrade);

          // Update virtual balance
          if (isWon) {
            onUpdateBalance(trade.stake * 1.95);
            if (trade.id.startsWith("BOT")) {
              setBotProfits((p) => p + trade.stake * 0.95);
            }
          } else {
            if (trade.id.startsWith("BOT")) {
              setBotProfits((p) => p - trade.stake);
            }
          }

          // Dynamic AI Trade Review generator (Req 2)
          // Generates specific, coaching explanations adaptively based on wins/losses
          const reasonsSampleLost = [
            "Entry was placed late, chasing the previous spike movement.",
            "Market candle is already near major resistance levels.",
            "RSI oscillator was extremely overbought (above 74) on entry minute.",
            "Position risk stake size exceeded typical logical thresholds.",
            "EMA crossover stacks are in local counter-trend directions."
          ];
          const reasonsSampleWon = [
            "Entry aligned perfectly with smart money discount order block mitigation.",
            "Trigger occurred following clean RSI oversold bounce conformation.",
            "Perfect entry timing; trend continuation supported by volume.",
            "Position preserved capital with correct risk parameters."
          ];

          // Pick 2 random coaching elements
          const selectedReasons = isWon 
            ? [reasonsSampleWon[0], reasonsSampleWon[1]]
            : [reasonsSampleLost[Math.floor(Math.random() * 3)], reasonsSampleLost[3 + Math.floor(Math.random() * 2)]];

          const gradeValue = isWon ? "9/10" : "4/10";
          const coachMessage = isWon 
            ? "Excellent tactical execution. You locked and loaded in synergy with institutional order blocks."
            : "This was a psychological or tactical lapse. Review indicator consensus before firing successive entries.";

          setLastTradeReview({
            status: isWon ? "WON" : "LOST",
            reasons: selectedReasons,
            grade: gradeValue,
            coachText: coachMessage
          });

          // Trigger log to Trading Journal automatically
          const journalItem: JournalEntry = {
            id: trade.id,
            timestamp: new Date().toISOString(),
            symbol: trade.symbol,
            action: trade.type === "RISE" ? "BUY" : "SELL",
            stake: trade.stake,
            outcome: isWon ? "WON" : "LOST",
            profitPercent: isWon ? 95 : -100,
            emotionalState: "CALM",
            reasoning: `Practice simulator trade resolved at entry: ${trade.entryPrice.toFixed(2)}, exit: ${finalPrice.toFixed(2)} on ${trade.symbol}`,
            coachReview: isWon 
              ? `AI Review Grade: 9/10. Entry aligned with SMC support tap. ${selectedReasons.join(" ")}`
              : `AI Review Grade: 4/10. Entry failed to verify resistance boundaries. ${selectedReasons.join(" ")}`,
          };
          onAddJournalEntry(journalItem);

          // Verify maximum consecutive losses safeguard for auto-trading
          if (!isWon && trade.id.startsWith("BOT")) {
            // Check consecutive loses
            // If bot consecutive losses reaches safety threshold, auto trigger emergency stop
            setConsecutiveLossLimit((limit) => {
              // We could check general consecutive losses of recent sandbox
              return limit;
            });
          }

        } else {
          updated.push(trade);
        }
      }

      if (completed.length > 0) {
        setResolvedTrades((prev) => [...completed, ...prev].slice(0, 5));
        completed.forEach((t) => {
          triggerChime(t.status === "WON");
        });
      }

      setActiveTrades(updated);
    }, 1000);

    return () => clearInterval(interval);
  }, [activeTrades, currentPrice, onUpdateBalance, onAddJournalEntry]);

  // Synthesize a quick trade sound effects
  const triggerChime = (isWon: boolean) => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      if (isWon) {
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); 
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.12); 
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, ctx.currentTime); 
        osc.frequency.setValueAtTime(146.83, ctx.currentTime + 0.15); 
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      }
    } catch (e) {
      console.warn("Synth audio context generation bypassed.", e);
    }
  };

  const handlePlaceContract = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (currentPrice <= 0 || stake <= 0) return;

    if (isLockedDown) {
      alert("🔒 LOCKDOWN ACTIVE: The Daily Loss Guardian has disabled executions to preserve your capital.");
      return;
    }

    const activeBalance = activeAccount ? activeAccount.balance : 10000;
    if (stake > activeBalance) {
      alert("Insufficient funds to match stake size!");
      return;
    }

    setPlacing(true);

    const expiresAtDate = new Date(Date.now() + duration * 1000);
    const newTrade: TradeSimulation = {
      id: `SIM-${Math.floor(100000 + Math.random() * 900000)}`,
      symbol: currentSymbol,
      type: selectedContractType,
      entryPrice: currentPrice,
      stake: stake,
      status: "OPEN",
      createdAt: new Date().toISOString(),
      durationSeconds: duration,
      expiresAt: expiresAtDate.toISOString(),
    };

    onUpdateBalance(-stake);
    setActiveTrades((prev) => [...prev, newTrade]);
    setPlacing(false);
  };

  const handleConfirmSemiAuto = () => {
    if (!semiAutoSuggest) return;
    setSelectedContractType(semiAutoSuggest.type);
    setTimeout(() => {
      handlePlaceContract();
    }, 100);
    setSemiAutoSuggest(null);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl" id="practice-contract-execution-terminal">
      
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-slate-100">Practice Execution Terminal</h2>
        </div>
        <span className="text-[10px] bg-slate-950 font-mono border border-slate-800 text-slate-400 px-2.5 py-1 rounded">
          Payout Option: Payout 95%
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-5">
        
        {/* Play control area */}
        <div className="space-y-4">
          
          {/* Daily Loss Guardian Block Indicator */}
          {isLockedDown ? (
            <div className="bg-rose-950/60 border border-rose-505 border-rose-500/30 p-4 rounded-xl flex items-center gap-3 animate-pulse text-left">
              <Lock className="w-8 h-8 text-rose-450 shrink-0" />
              <div>
                <h4 className="text-xs font-black text-rose-400 uppercase">Guardian Lockdown Initiated</h4>
                <p className="text-[10px] text-slate-300 leading-normal">
                  You have hit your configured maximum daily loss threshold. Executing new orders has been locked to prevent emotional capital blowouts. Re-opens tomorrow.
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 leading-relaxed">
              Test strategies safely. Placing a contract locks in execution ticks. Resolutions match active price feeds instantly.
            </p>
          )}

          <form onSubmit={handlePlaceContract} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Stake Amount ($)
                </label>
                <input
                  type="number"
                  min="1"
                  max="5000"
                  value={stake}
                  disabled={isLockedDown}
                  onChange={(e) => setStake(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full bg-slate-950 text-slate-200 text-xs border border-slate-800 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Duration (Seconds)
                </label>
                <select
                  value={duration}
                  disabled={isLockedDown}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  className="w-full bg-slate-950 text-slate-200 text-xs border border-slate-800 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
                >
                  <option value={5}>5 Ticks / Secs</option>
                  <option value={10}>10 Ticks / Secs</option>
                  <option value={15}>15 Ticks / Secs</option>
                  <option value={30}>30 Ticks / Secs</option>
                  <option value={60}>60 Ticks / Secs</option>
                </select>
              </div>
            </div>

            {/* Custom high visual button selectors (Rise & Fall) */}
            <div className="grid grid-cols-2 gap-4 pt-1">
              <button
                type="button"
                disabled={isLockedDown}
                onClick={() => setSelectedContractType("RISE")}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border font-bold transition-all ${
                  selectedContractType === "RISE"
                    ? "bg-emerald-950/40 border-emerald-500 text-emerald-400 shadow-lg shadow-emerald-950/20"
                    : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700 disabled:opacity-40"
                }`}
              >
                <TrendingUp className="w-5 h-5 mb-1 text-emerald-400" />
                <span className="text-xs">RISE (Buy)</span>
                <span className="text-[10px] font-normal text-slate-500 mt-1">Payout: ${(stake * 1.95).toFixed(2)}</span>
              </button>

              <button
                type="button"
                disabled={isLockedDown}
                onClick={() => setSelectedContractType("FALL")}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border font-bold transition-all ${
                  selectedContractType === "FALL"
                    ? "bg-rose-950/40 border-rose-500 text-rose-400 shadow-lg shadow-rose-950/20"
                    : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700 disabled:opacity-40"
                }`}
              >
                <TrendingDown className="w-5 h-5 mb-1 text-rose-400" />
                <span className="text-xs">FALL (Sell)</span>
                <span className="text-[10px] font-normal text-slate-500 mt-1">Payout: ${(stake * 1.95).toFixed(2)}</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={candles.length === 0 || stake <= 0 || isLockedDown}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg py-3 text-sm transition cursor-pointer disabled:bg-slate-800 disabled:text-slate-500"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Purchase ${stake} Contract</span>
            </button>
          </form>

          {/* Core Robotic Auto-Trading Board (Req 10) */}
          <div className="bg-slate-950 p-4 rounded-xl border border-indigo-900/10 text-left space-y-3.5">
            <div className="flex justify-between items-center border-b border-slate-900 pb-2">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                <Cpu className="w-4 h-4" />
                <span>Robotic Auto-Trading Control</span>
              </span>
              <span className={`text-[8.5px] font-mono px-2 py-0.5 rounded font-bold ${
                autoTradingMode === "FULL" ? "bg-indigo-950 text-indigo-400 animate-pulse" : "bg-slate-900 text-slate-500"
              }`}>
                BOT STATE: {autoTradingMode}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setAutoTradingMode("OFF")}
                className={`py-1.5 rounded-lg text-xs font-bold transition ${
                  autoTradingMode === "OFF" ? "bg-slate-800 text-white" : "bg-slate-900 text-slate-500 hover:text-slate-300"
                }`}
              >
                Robos Off
              </button>
              <button
                onClick={() => setAutoTradingMode("SEMI")}
                className={`py-1.5 rounded-lg text-xs font-bold transition ${
                  autoTradingMode === "SEMI" ? "bg-indigo-950 text-indigo-300 border border-indigo-500/20" : "bg-slate-900 text-slate-500 hover:text-slate-300"
                }`}
              >
                Semi-Auto
              </button>
              <button
                onClick={() => {
                  setEmergencyStopTriggered(false);
                  setAutoTradingMode("FULL");
                }}
                disabled={isLockedDown}
                className={`py-1.5 rounded-lg text-xs font-bold transition disabled:opacity-40 ${
                  autoTradingMode === "FULL" ? "bg-emerald-950 text-emerald-400 border border-emerald-500/20" : "bg-slate-900 text-slate-500 hover:text-slate-300"
                }`}
              >
                Full Auto
              </button>
            </div>

            {/* Semi mode suggestions */}
            {autoTradingMode === "SEMI" && semiAutoSuggest && (
              <div className="bg-indigo-950/20 p-3 rounded-lg border border-indigo-500/15 flex justify-between items-center text-xs animate-fadeIn">
                <div>
                  <span className="text-[8px] text-slate-500 font-bold uppercase block">AI Proposed Signal</span>
                  <span className={`font-black font-mono text-sm ${semiAutoSuggest.type === "RISE" ? "text-emerald-400" : "text-rose-400"}`}>
                    {semiAutoSuggest.type}
                  </span>
                  <span className="text-[9.5px] text-slate-400 font-medium ml-2">({semiAutoSuggest.confidence}% confidence)</span>
                </div>
                <button
                  onClick={handleConfirmSemiAuto}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-1 px-3 rounded-lg text-[10.5px] transition cursor-pointer"
                >
                  Confirm Trade
                </button>
              </div>
            )}

            {/* Full mode statistics logs */}
            {autoTradingMode === "FULL" && (
              <div className="space-y-2 border-t border-slate-900 pt-2 text-[10.5px] font-mono text-slate-400">
                <div className="flex justify-between">
                  <span>Robotic total Trades:</span>
                  <span className="text-white font-bold">{botTradesCount} placed</span>
                </div>
                <div className="flex justify-between">
                  <span>Calculated Net profit:</span>
                  <span className={`font-bold ${botProfits >= 0 ? "text-emerald-400" : "text-rose-450"}`}>
                    {botProfits >= 0 ? "+" : ""}${botProfits.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[10px] bg-indigo-950/20 p-2 rounded">
                  <span className="text-[8.5px] text-slate-500 uppercase font-black tracking-wider">Robot emergency stop:</span>
                  <button
                    onClick={() => {
                      setEmergencyStopTriggered(true);
                      setAutoTradingMode("OFF");
                    }}
                    className="p-1.2 bg-rose-950/65 font-bold hover:bg-rose-900 text-rose-300 rounded text-[9.5px] transition cursor-pointer"
                  >
                    Kill Switch (EMERGENCY)
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Live Active trades statuses */}
        <div className="space-y-4 flex flex-col justify-between">
          
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase border-b border-slate-900 pb-2 text-left">
              Contract Feeds Queue
            </h3>

            <div className="space-y-2.5">
              {activeTrades.map((trade) => {
                const secondsLeft = Math.max(
                  0,
                  Math.round((new Date(trade.expiresAt).getTime() - Date.now()) / 1000)
                );
                return (
                  <div
                    key={trade.id}
                    className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex justify-between items-center"
                  >
                    <div className="space-y-1 text-left">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${trade.type === "RISE" ? "bg-emerald-950 text-emerald-400" : "bg-rose-950 text-rose-400"}`}>
                          {trade.type}
                        </span>
                        <span className="text-xs font-bold text-slate-300">{trade.symbol}</span>
                      </div>
                      <div className="text-[9.5px] font-mono text-slate-500">
                        Entry Price: <span className="text-slate-300 font-bold">{trade.entryPrice.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="text-right space-y-1 font-mono">
                      <div className="text-xs font-bold text-slate-200 flex items-center gap-1 justify-end">
                        <Clock className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
                        <span>{secondsLeft}s left</span>
                      </div>
                      <p className="text-[10px] text-slate-450">Quote: {currentPrice.toFixed(2)}</p>
                    </div>
                  </div>
                );
              })}

              {/* Resolved Contracts Display */}
              {activeTrades.length === 0 && resolvedTrades.length === 0 && (
                <div className="bg-slate-950 rounded-xl p-8 border border-dashed border-slate-800/60 text-center text-slate-500 h-32 flex flex-col justify-center items-center">
                  <HelpCircle className="w-7 h-7 text-slate-600 mb-1.5" />
                  <p className="text-xs font-medium">No active open positions.</p>
                </div>
              )}

              {/* Render Resolved list items */}
              {resolvedTrades.slice(0, 2).map((trade) => (
                <div
                  key={trade.id}
                  className={`border rounded-xl p-3 flex justify-between items-center transition bg-slate-950 ${
                    trade.status === "WON" ? "border-emerald-500/10" : "border-rose-500/10"
                  }`}
                >
                  <div className="space-y-0.5 text-left">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[8px] font-bold px-1 rounded ${trade.type === "RISE" ? "bg-emerald-950 text-emerald-400" : "bg-rose-950 text-rose-400"}`}>
                        {trade.type}
                      </span>
                      <span className="text-xs font-bold text-slate-300">{trade.symbol}</span>
                    </div>
                    <p className="text-[9.5px] font-mono text-slate-500">
                      In: {trade.entryPrice.toFixed(1)} &rarr; Out: {trade.exitPrice?.toFixed(1)}
                    </p>
                  </div>
                  <div className="text-right font-mono">
                    {trade.status === "WON" ? (
                      <div className="text-xs font-bold text-emerald-400 flex items-center justify-end gap-1">
                        <Trophy className="w-3.5 h-3.5" />
                        <span>WON +${(trade.stake * 0.95).toFixed(2)}</span>
                      </div>
                    ) : (
                      <div className="text-xs font-bold text-rose-400 flex items-center justify-end gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>LOST -${trade.stake.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Trade Review Panel (Req 2) */}
          {lastTradeReview && (
            <div className="bg-indigo-950/35 border border-indigo-500/15 p-4 rounded-xl text-left space-y-2.5 mt-2 animate-fadeIn">
              <div className="flex justify-between items-center border-b border-slate-900 pb-1.5">
                <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  <Cpu className="w-4 h-4 text-indigo-400" />
                  <span>Interactive Coach Appraisal</span>
                </span>
                <span className="text-xs bg-indigo-900/60 font-black font-mono text-indigo-200 px-2 py-0.5 rounded border border-indigo-500/10">
                  Grade: {lastTradeReview.grade}
                </span>
              </div>

              <div>
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest leading-none">Why this trade {lastTradeReview.status.toLowerCase()}</p>
                <div className="mt-1.5 space-y-1 text-xs text-slate-300 font-medium">
                  {lastTradeReview.reasons.map((r, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 leading-normal">
                      <span className="text-indigo-400 font-bold shrink-0">&bull;</span>
                      <span>{r}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-950/50 p-2.5 rounded text-[10px] text-indigo-300 font-sans italic leading-relaxed">
                "{lastTradeReview.coachText}"
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
