import React, { useState } from "react";
import AccountConnector from "./AccountConnector";
import { DerivAccount } from "../types";
import { 
  Sliders, 
  Brain, 
  ShieldAlert, 
  Sparkles, 
  Landmark, 
  Bolt, 
  UserCheck, 
  HelpCircle,
  TrendingUp,
  Award
} from "lucide-react";

interface SettingsTabProps {
  isAdvancedMode: boolean;
  setIsAdvancedMode: (v: boolean) => void;
  accounts: DerivAccount[];
  activeAccountId: string | null;
  onLink: (token: string, nickname: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  onSelect: (loginid: string) => void;
  onRemove: (loginid: string) => void;
  isConnected: boolean;
  statusText: string;
}

export default function SettingsTab({
  isAdvancedMode,
  setIsAdvancedMode,
  accounts,
  activeAccountId,
  onLink,
  onSelect,
  onRemove,
  isConnected,
  statusText,
}: SettingsTabProps) {
  // Demo risk parameters
  const [dailyLossLimit, setDailyLossLimit] = useState(150);
  const [stakeWarning, setStakeWarning] = useState(25);
  const [telegramNotification, setTelegramNotification] = useState(false);
  const [guardianSaved, setGuardianSaved] = useState(false);

  const handleSaveGuardian = (e: React.FormEvent) => {
    e.preventDefault();
    setGuardianSaved(true);
    setTimeout(() => setGuardianSaved(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn" id="settings-stage-wrapper">
      
      {/* Title */}
      <div className="text-left pb-2">
        <h2 className="text-xl font-bold font-sans text-white flex items-center gap-2">
          <Bolt className="w-5 h-5 text-indigo-400" />
          Settings & Guardrails
        </h2>
        <p className="text-xs text-slate-400">Configure safety mechanisms, account tokens, and experience level mode toggles.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Left Column: UI Level Toggles & Loss Limits */}
        <div className="space-y-6 text-left">
          
          {/* Mode Switcher */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-semibold tracking-wider text-slate-300 uppercase flex items-center gap-2">
              <Brain className="w-4 h-4 text-indigo-400" />
              Interface Level Selector
            </h3>

            <p className="text-xs text-slate-400 leading-normal">
              Simplify navigation based on your trading experience. **Beginner Mode** completely hides mathematical indicators, converting volatile data into plain English advice.
            </p>

            <div className="flex gap-2.5 bg-slate-950 p-1.5 rounded-xl border border-slate-850">
              <button
                type="button"
                onClick={() => setIsAdvancedMode(false)}
                className={`flex-1 py-3 text-xs font-bold rounded-lg transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  !isAdvancedMode 
                    ? "bg-slate-800 text-white border border-slate-750 font-black shadow-inner shadow-black/40 text-emerald-400" 
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Beginner Mode</span>
                <span className="text-[9px] text-slate-500 font-normal">Plain English Advice</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAdvancedMode(true)}
                className={`flex-1 py-3 text-xs font-bold rounded-lg transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  isAdvancedMode 
                    ? "bg-indigo-600 text-white font-black shadow-inner shadow-indigo-950/40 text-indigo-200" 
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Sliders className="w-4 h-4 text-indigo-400" />
                <span>Advanced Mode</span>
                <span className="text-[9px] text-slate-500 font-normal">Indicators & SMC</span>
              </button>
            </div>

            <div className="p-3.5 bg-slate-950/80 border border-slate-850 rounded-xl text-[10.5px] text-slate-400">
              {!isAdvancedMode ? (
                <span className="text-emerald-400">
                  ✔ **Active: Beginner Mode**. Complex indicator abbreviations (RSI, ADX, MACD, BOS, CHOCH, FVG) are currently translated to simplified concepts like "Market Mood", "Momentum", and "Control Shift".
                </span>
              ) : (
                <span className="text-indigo-400">
                  ✔ **Active: Advanced Mode**. Full raw technical details, trend parameters, patterns probabilities, SMC structure panels, and support lines are visible on your Analyze board.
                </span>
              )}
            </div>
          </div>

          {/* Daily Loss Guardian limit input */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-semibold tracking-wider text-slate-300 uppercase flex items-center gap-2 mb-3">
              <ShieldAlert className="w-4 h-4 text-emerald-500" />
              Daily Loss Guardian Safeguards
            </h3>
            
            <form onSubmit={handleSaveGuardian} className="space-y-4">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Max Daily Drawdown Limit ($)</label>
                <input
                  type="number"
                  value={dailyLossLimit}
                  onChange={(e) => setDailyLossLimit(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full bg-slate-950 text-slate-250 border border-slate-800 rounded-xl px-3 py-2.5 text-xs focus:ring-1 focus:ring-emerald-500 font-mono"
                />
                <p className="text-[10px] text-slate-500 mt-1">Locks simulation terminal if cumulative trade losses exceed this value within 24hr.</p>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Max Single Trade Stake Safeguard ($)</label>
                <input
                  type="number"
                  value={stakeWarning}
                  onChange={(e) => setStakeWarning(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full bg-slate-950 text-slate-250 border border-slate-800 rounded-xl px-3 py-2.5 text-xs focus:ring-1 focus:ring-emerald-500 font-mono"
                />
                <p className="text-[10px] text-slate-500 mt-1">Triggers confirmation alerts if trade stakes exceed this amount to prevent revenge trading blowout loops.</p>
              </div>

              <div className="flex items-center gap-2.5 bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                <input
                  id="notif"
                  type="checkbox"
                  checked={telegramNotification}
                  onChange={(e) => setTelegramNotification(e.target.checked)}
                  className="accent-indigo-500 rounded border-slate-800 h-4 w-4 cursor-pointer"
                />
                <label htmlFor="notif" className="text-xs text-slate-350 cursor-pointer select-none">
                  Enable Guardian Telegram Alerts (Push alerts on excessive drawdown detected)
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-xs font-bold text-slate-200 rounded-xl transition cursor-pointer uppercase tracking-wider"
              >
                {guardianSaved ? "✔ Safeguards Updated" : "Save Guardian Safeguards"}
              </button>
            </form>
          </div>

        </div>

        {/* Right Column: Account Linker Connector */}
        <div>
          <AccountConnector
            accounts={accounts}
            activeAccountId={activeAccountId}
            onLink={onLink}
            onSelect={onSelect}
            onRemove={onRemove}
            isConnected={isConnected}
            statusText={statusText}
          />
        </div>

      </div>

    </div>
  );
}
