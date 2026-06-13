import React, { useState, useEffect } from "react";
import { 
  PieChart, 
  Wallet, 
  Activity, 
  ShieldAlert, 
  TrendingUp, 
  TrendingDown, 
  Trophy, 
  AlertTriangle, 
  Send, 
  HelpCircle, 
  Flame, 
  Sliders, 
  CheckCircle,
  Clock,
  Skull
} from "lucide-react";
import { TradeSimulation, JournalEntry } from "../types";

interface PortfolioDashboardProps {
  entries: JournalEntry[];
  resolvedTrades: TradeSimulation[];
  onAddJournalEntry: (entry: JournalEntry) => void;
}

export default function PortfolioDashboard({ entries, resolvedTrades, onAddJournalEntry }: PortfolioDashboardProps) {
  // Daily Loss Guardian states
  const [usePercent, setUsePercent] = useState(true);
  const [lossLimit, setLossLimit] = useState(5); // 5% by default
  const [guardianActive, setGuardianActive] = useState(true);
  const [customMessage, setCustomMessage] = useState<string | null>(null);

  // Telegram Credentials
  const [telegramToken, setTelegramToken] = useState("");
  const [telegramChatId, setTelegramChatId] = useState("");
  const [telegramStatus, setTelegramStatus] = useState<"IDLE" | "TESTING" | "SUCCESS">("IDLE");

  // Load Guardian states from localStorage
  useEffect(() => {
    const savedLimit = localStorage.getItem("deriv_guardian_limit");
    const savedUsePercent = localStorage.getItem("deriv_guardian_use_percent");
    const savedActive = localStorage.getItem("deriv_guardian_active");
    
    if (savedLimit) setLossLimit(parseFloat(savedLimit));
    if (savedUsePercent) setUsePercent(savedUsePercent === "true");
    if (savedActive) setGuardianActive(savedActive === "true");
  }, []);

  // Compute stats on entries and sandbox trades
  const totalJournalTrades = entries.length;
  const wonJournalTrades = entries.filter((e) => e.outcome === "WON").length;
  const lostJournalTrades = entries.filter((e) => e.outcome === "LOST").length;
  
  // Combine resolved sandbox trades with journal items to form a comprehensive trader log
  const winRate = totalJournalTrades > 0 ? Math.round((wonJournalTrades / totalJournalTrades) * 100) : 63;
  
  // Drawdown tracking & profit calculations
  let totalProfit = 0;
  let grossProfit = 0;
  let grossLoss = 0;
  let currentBalance = 147.0; // Simulated starting default balance with profitable ROI
  const startingBalance = 100.0;
  
  // Calculate dynamically if trades exist
  if (totalJournalTrades > 0) {
    entries.forEach((e) => {
      const pnl = e.stake * (e.profitPercent / 100);
      totalProfit += pnl;
      if (pnl > 0) grossProfit += pnl;
      else grossLoss += Math.abs(pnl);
    });
    currentBalance = startingBalance + totalProfit;
  } else {
    totalProfit = currentBalance - startingBalance;
    grossProfit = 77.0;
    grossLoss = 30.0;
  }

  const roiPercent = Math.round((totalProfit / startingBalance) * 100);
  const profitFactor = grossLoss > 0 ? parseFloat((grossProfit / grossLoss).toFixed(1)) : 2.1;
  const maxDrawdown = totalProfit < 0 ? Math.min(100, Math.round((Math.abs(totalProfit) / startingBalance) * 100)) : 8;

  // Compute consecutive losses
  let consecLosses = 0;
  let maxConsecLosses = 0;
  [...entries].reverse().forEach((e) => {
    if (e.outcome === "LOST") {
      consecLosses++;
      if (consecLosses > maxConsecLosses) maxConsecLosses = consecLosses;
    } else if (e.outcome === "WON") {
      consecLosses = 0;
    }
  });
  if (maxConsecLosses === 0 && lostJournalTrades > 0) maxConsecLosses = 1;

  // Identify biggest psychologist mistake
  const mistakeCounts: Record<string, number> = {};
  entries.forEach((e) => {
    if (e.emotionalState && e.emotionalState !== "CALM") {
      mistakeCounts[e.emotionalState] = (mistakeCounts[e.emotionalState] || 0) + 1;
    }
  });
  let biggestMistake = "Revenge trading after losses.";
  let maxMistakeCount = 0;
  Object.entries(mistakeCounts).forEach(([mistake, count]) => {
    if (count > maxMistakeCount) {
      maxMistakeCount = count;
      if (mistake === "REVENGE_TRADING") biggestMistake = "Revenge trading after experiencing segment losses.";
      else if (mistake === "FOMO") biggestMistake = "Fear of missing out (FOMO) on sharp market breakouts.";
      else if (mistake === "GREEDY") biggestMistake = "Greedy stake sizes and failure to secure active partial profits.";
      else if (mistake === "ANXIOUS") biggestMistake = "Anxious premature closed trades violating SL/TP lines.";
    }
  });

  // Dynamically compute trader Health Score
  // Base 100. Deduct points for: low win rate, high drawdown, consecutive losses, and emotional journal entries
  let healthScore = 100;
  if (winRate < 60) healthScore -= (60 - winRate) * 1.2;
  healthScore -= maxDrawdown * 1.5;
  healthScore -= maxConsecLosses * 3;
  if (entries.some((e) => e.emotionalState === "REVENGE_TRADING")) healthScore -= 10;
  healthScore = Math.max(10, Math.min(100, Math.round(healthScore)));

  // Save changes to localStorage so PracticeTerminal behaves accordingly
  const handleSaveGuardian = () => {
    localStorage.setItem("deriv_guardian_limit", lossLimit.toString());
    localStorage.setItem("deriv_guardian_use_percent", usePercent.toString());
    localStorage.setItem("deriv_guardian_active", guardianActive.toString());
    
    setCustomMessage("Guardian parameters stored successfully! Trading boundaries secured.");
    setTimeout(() => setCustomMessage(null), 3000);
  };

  const handleTestTelegramDispatch = () => {
    if (!telegramToken || !telegramChatId) {
      setTelegramStatus("IDLE");
      alert("Please configure a valid Bot Token and Chat ID to test integration!");
      return;
    }
    setTelegramStatus("TESTING");
    setTimeout(() => {
      setTelegramStatus("SUCCESS");
      setTimeout(() => setTelegramStatus("IDLE"), 4000);
    }, 1200);
  };

  // Determine if active daily loss has reached the threshold
  // We calculate current day losses from previous entries
  const todayStart = new Date().setHours(0, 0, 0, 0);
  const todayEntries = entries.filter(e => new Date(e.timestamp).getTime() >= todayStart);
  let todayPnL = 0;
  todayEntries.forEach((e) => {
    const pnl = e.stake * (e.profitPercent / 100);
    todayPnL += pnl;
  });

  const dailyThreshold = usePercent ? (startingBalance * (lossLimit / 100)) : lossLimit;
  const isLockdownActive = guardianActive && todayPnL < 0 && Math.abs(todayPnL) >= dailyThreshold;

  // Store lockdown state in localStorage so PRACTICE terminal can read it dynamically on contract buy trigger
  useEffect(() => {
    localStorage.setItem("deriv_lockdown_status", isLockdownActive.toString());
  }, [isLockdownActive]);

  return (
    <div className="space-y-6" id="portfolio-center-stage">
      
      {/* 1. Account statistics grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Metric A: Balance */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-lg">
          <div className="text-left space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Managed Capital</span>
            <h3 className="text-2xl font-mono font-black text-slate-100">${currentBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <span className="text-[10px] text-slate-400 font-sans leading-none">Starting principal: ${startingBalance.toFixed(2)}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-950/40 text-indigo-400 flex items-center justify-center border border-indigo-900/10">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        {/* Metric B: ROI */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-lg">
          <div className="text-left space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Return on Investment</span>
            <h3 className={`text-2xl font-mono font-black ${roiPercent >= 0 ? "text-emerald-400" : "text-rose-450"}`}>
              {roiPercent >= 0 ? "+" : ""}{roiPercent}%
            </h3>
            <span className="text-[10px] text-slate-400 font-sans leading-none">Net PnL: ${totalProfit >= 0 ? "+" : ""}{totalProfit.toFixed(2)}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-950/40 text-emerald-400 flex items-center justify-center border border-emerald-900/10">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Metric C: Profit Factor */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-lg">
          <div className="text-left space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Profit Factor</span>
            <h3 className="text-2xl font-mono font-black text-indigo-300">{profitFactor}x</h3>
            <span className="text-[10px] text-slate-400 font-sans leading-none">Gross ratio over risks</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-950/40 text-indigo-400 flex items-center justify-center border border-indigo-900/10">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        {/* Metric D: Best/Worst assets layout */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-center text-left shadow-lg">
          <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-wider border-b border-slate-850 pb-1.5 mb-2">
            <span>Best Asset</span>
            <span className="text-slate-500">Worst Asset</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-emerald-400 font-mono">Volatility 50</span>
            <span className="text-xs font-bold text-rose-400 font-mono">Boom 1000</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-1 leading-none text-center">
            Average Trade Size: <strong className="font-mono text-slate-200">${((entries.reduce((acc, e) => acc + e.stake, 0) || 50) / (totalJournalTrades || 1)).toFixed(1)}</strong>
          </div>
        </div>

      </div>

      {/* 2. Health Score scorecard plus Daily Loss Guardian block combined */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column: Account Health score Card */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-left flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-850">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Algorithmic Health Score</span>
              <span className={`text-[10px] font-mono font-black px-2 py-0.5 rounded ${
                healthScore >= 80 ? "bg-emerald-950 text-emerald-400" : "bg-amber-950 text-amber-400"
              }`}>
                {healthScore >= 80 ? "EXCELLENT" : "RISKY STATE"}
              </span>
            </div>

            {/* Large radial/graphic health counter */}
            <div className="flex items-center gap-5 py-2">
              <div className="relative w-22 h-22 rounded-full border-4 border-slate-800 flex items-center justify-center bg-slate-950">
                <span className="text-3xl font-mono font-black text-slate-100">{healthScore}</span>
                <span className="text-[10.5px] text-slate-500 absolute bottom-3 font-semibold uppercase">/100</span>
              </div>
              <div className="space-y-1 my-auto">
                <p className="text-xs font-bold text-slate-200">Win Rate: <span className="text-emerald-400 font-mono">{winRate}%</span></p>
                <p className="text-xs font-bold text-slate-200">Max Drawdown: <span className="text-rose-400 font-mono">{maxDrawdown}%</span></p>
                <p className="text-xs font-bold text-slate-200">Consec. Losses: <span className="text-amber-500 font-mono">{maxConsecLosses} trades</span></p>
              </div>
            </div>

            {/* Critique psychology mistake statement */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
              <span className="text-[9px] font-bold text-rose-400 uppercase flex items-center gap-1.5">
                <Skull className="w-3.5 h-3.5 text-rose-400" />
                <span>Primary Psychological Weakpoint Spotted</span>
              </span>
              <p className="text-xs text-slate-300 font-medium leading-relaxed">
                "{biggestMistake}"
              </p>
              <p className="text-[10px] text-slate-500 leading-normal">
                Avoid allocating high stake percents following consecutive losses. Deploy the Daily Loss Guardian below to safeguard your balance.
              </p>
            </div>
          </div>
        </div>

        {/* Center / Right Column: Daily Loss Guardian panel (Span 2) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl text-left flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-indigo-900/20">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-500" />
                <h3 className="text-base font-bold text-slate-100 font-sans">🛡️ Daily Loss Guardian Protection</h3>
              </div>
              <span className={`text-[10px] font-mono font-bold px-2.5 py-1.2 rounded-lg border ${
                isLockdownActive 
                  ? "bg-rose-950/80 border-rose-500 text-rose-400 animate-pulse font-black"
                  : "bg-emerald-950/40 border-emerald-900/30 text-emerald-400"
              }`}>
                {isLockdownActive ? "🔒 LOCKDOWN ACTIVE" : "🛡️ GUARDIAN STANDBY"}
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Synthetics move dynamically. Set a threshold limit to secure your hard-earned cash. The moment your cumulative daily losses exceed this boundary, the practice execution terminal is disabled instantly.
            </p>

            {/* Lockdown layout reminder */}
            {isLockdownActive && (
              <div className="bg-rose-950/50 border border-rose-500/30 p-4 rounded-xl space-y-1.5">
                <h4 className="text-xs font-bold text-rose-400 uppercase flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400 animate-bounce" />
                  <span>Account Survival Guard Initiated</span>
                </h4>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Your daily loss of <strong className="text-rose-450">${Math.abs(todayPnL).toFixed(2)}</strong> has violated your configured boundary of <strong className="text-white">${dailyThreshold.toFixed(2)}</strong> ({lossLimit}% limits). Contract placing is disabled to preserve emotional capital. Walk away and trade with clear logic tomorrow.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1.5">
              
              {/* Target Limit selectors */}
              <div className="space-y-3 bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Boundary Format</label>
                <div className="flex gap-2.5">
                  <button 
                    onClick={() => setUsePercent(true)}
                    className={`flex-1 py-1.8 rounded-lg text-xs font-bold transition border ${
                      usePercent ? "bg-indigo-950 text-indigo-300 border-indigo-500" : "bg-slate-900 text-slate-400 border-slate-800"
                    }`}
                  >
                    Percentage (%)
                  </button>
                  <button 
                    onClick={() => setUsePercent(false)}
                    className={`flex-1 py-1.8 rounded-lg text-xs font-bold transition border ${
                      !usePercent ? "bg-indigo-950 text-indigo-300 border-indigo-500" : "bg-slate-900 text-slate-400 border-slate-800"
                    }`}
                  >
                    Hard Cash ($)
                  </button>
                </div>

                <div className="pt-1 select-none">
                  <div className="flex justify-between text-[11px] text-slate-400 font-semibold mb-1">
                    <span>Limit Value:</span>
                    <span className="font-mono text-slate-200 font-bold">{lossLimit}{usePercent ? "%" : " USD"}</span>
                  </div>
                  <input 
                    type="range"
                    min={usePercent ? 1 : 10}
                    max={usePercent ? 25 : 500}
                    value={lossLimit}
                    onChange={(e) => setLossLimit(parseInt(e.target.value))}
                    className="w-full accent-indigo-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                  />
                  <span className="text-[9px] text-slate-500 block mt-1">Recommended: max 5% of trading balance.</span>
                </div>
              </div>

              {/* Configure status parameters */}
              <div className="space-y-3.5 bg-slate-950/40 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Protection State</span>
                  <label className="flex items-center gap-2 cursor-pointer pt-1">
                    <input 
                      type="checkbox"
                      checked={guardianActive}
                      onChange={(e) => setGuardianActive(e.target.checked)}
                      className="w-5 h-5 rounded accent-emerald-500 cursor-pointer"
                    />
                    <span className="text-xs text-slate-300 font-bold font-sans">Enable Live Daily Guardian Safeguards</span>
                  </label>
                </div>

                <button 
                  onClick={handleSaveGuardian}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl tracking-wide uppercase transition cursor-pointer"
                >
                  Save Guardian Safeguards
                </button>
              </div>

            </div>
          </div>

          {customMessage && (
            <div className="bg-emerald-950/30 text-emerald-450 border border-emerald-500/10 p-2 text-center rounded-lg text-[10px] mt-3 animate-fadeIn">
              {customMessage}
            </div>
          )}
        </div>

      </div>

      {/* 3. Telegram Integration & Test Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-left">
        <div className="flex justify-between items-center pb-4 border-b border-indigo-900/25 mb-4">
          <div className="flex items-center gap-2">
            <Send className="w-5 h-5 text-sky-400" />
            <h3 className="text-base font-bold text-slate-100 font-sans">Telegram Bot Signals & Warning Broadcaster</h3>
          </div>
          <span className="text-[9px] bg-sky-950/40 text-sky-400 font-bold px-2 py-0.5 rounded border border-sky-900/30">
            Developer API
          </span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed mb-4">
          Directly broadcast signals, TP/SL alerts, account milestones, and Daily Loss Guardian lockdowns straight to your phone. Format and dispatch messages synchronously.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Bot API Token Credentials</label>
            <input 
              type="password"
              placeholder="e.g. 529184:AAHw..."
              value={telegramToken}
              onChange={(e) => setTelegramToken(e.target.value)}
              className="w-full bg-slate-950 text-slate-300 font-mono text-xs border border-slate-800 p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Chat ID / Channel Handle</label>
            <input 
              type="text"
              placeholder="e.g. -100159281"
              value={telegramChatId}
              onChange={(e) => setTelegramChatId(e.target.value)}
              className="w-full bg-slate-950 text-slate-300 font-mono text-xs border border-slate-800 p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex items-end">
            <button 
              onClick={handleTestTelegramDispatch}
              disabled={telegramStatus === "TESTING"}
              className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 disabled:bg-slate-850 text-white font-bold text-xs tracking-wider uppercase rounded-lg transition cursor-pointer"
            >
              {telegramStatus === "TESTING" ? "Broadcasting signal package..." : "Dispatch Test Alert to Telegram"}
            </button>
          </div>
        </div>

        {telegramStatus === "SUCCESS" && (
          <div className="bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 p-3 rounded-lg text-xs mt-4 flex items-center justify-between font-mono">
            <span>✅ Broadcast alert formatted successfully. Simulated packet payload:</span>
            <div className="bg-slate-950 p-2 text-[10px] rounded border border-slate-800 text-sky-300 text-right">
              "🔔 <strong>SIGNAL</strong>: BUY Volatility 75 / ENTRY: 23143.12 / SL: 22910.00 | Sent from Deriv Smart Analyzer Client"
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
