import React, { useState } from "react";
import { useDerivApi } from "./hooks/useDerivApi";
import { useFirebaseSync } from "./hooks/useFirebaseSync";
import HomeTab from "./components/HomeTab";
import AnalyzeTab from "./components/AnalyzeTab";
import JournalTab from "./components/JournalTab";
import SettingsTab from "./components/SettingsTab";
import AiCoachAndVoice from "./components/AiCoachAndVoice";
import { JournalEntry } from "./types";
import { 
  Home,
  LineChart, 
  BookOpen, 
  UserCheck, 
  Settings, 
  Activity, 
  Sparkles, 
  Sliders,
  Wallet,
  Brain,
  LogIn,
  LogOut,
  CloudLightning
} from "lucide-react";

export default function App() {
  const {
    isConnected,
    accounts,
    activeAccountId,
    activeAccount,
    liveCandles,
    currentSymbol,
    currentInterval,
    isLiveFeed,
    statusText,
    openPositions,
    tradeHistory,
    statement,
    linkAccount,
    setActiveAccountId,
    removeAccount,
    switchAsset,
    updateBalanceInstant,
  } = useDerivApi();

  const {
    user,
    authLoading,
    isConnected: isFirebaseConnected,
    journalEntries,
    riskSettings,
    aiMemory,
    notificationSetting,
    signInWithGoogle,
    logout,
    addJournalEntry,
    saveRiskSettings,
    saveAiMemory,
    saveNotificationSetting
  } = useFirebaseSync();

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<"home" | "analyze" | "journal" | "coach" | "settings">("home");

  // Global mode state toggle (Simplicity as highest priority, defaults to false i.e. Beginner Mode!)
  const [isAdvancedMode, setIsAdvancedMode] = useState<boolean>(false);

  const handleAddJournalEntry = (entry: JournalEntry) => {
    addJournalEntry(entry);
  };

  // Safe wrapper for virtual practice balance updates
  const handleUpdateBalance = (amount: number) => {
    updateBalanceInstant(amount);
  };

  // Sort portfolios to easily display demo vs real in summary banners
  const demoBalance = accounts.find((a) => a.isVirtual)?.balance ?? null;
  const realBalance = accounts.find((a) => !a.isVirtual)?.balance ?? null; // Null indicates unlinked to prevent mock signals
  const linkedDemoId = accounts.find((a) => a.isVirtual)?.loginid;
  const linkedRealId = accounts.find((a) => !a.isVirtual)?.loginid;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      
      {/* Top Header Section with Apple/Linear dark feel */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-850 px-6 py-4" id="applet-primary-header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          
          {/* Brand/Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-indigo-650 flex items-center justify-center shadow-lg shadow-emerald-500/15">
              <Activity className="w-6 h-6 text-white stroke-[2.5]" />
            </div>
            <div className="text-left">
              <h1 className="text-lg font-bold tracking-tight font-sans text-slate-100 flex items-center gap-2">
                Deriv Smart Analyzer
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono tracking-wider border uppercase ${
                  isAdvancedMode 
                    ? "bg-indigo-950/40 text-indigo-400 border-indigo-900/30" 
                    : "bg-emerald-950/40 text-emerald-400 border-emerald-900/30 font-bold"
                }`}>
                  {isAdvancedMode ? "Advanced Mode" : "Beginner Mode"}
                </span>
              </h1>
              <span className="text-[10px] text-slate-400 font-medium">
                Continuous Capital Guardian & Discipline Coach
              </span>
            </div>
          </div>

          {/* Quick Header Toggle & Balances Segment */}
          <div className="flex flex-wrap items-center gap-4">
            
            {/* Universal Firebase Cloud Sync */}
            <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-850 text-xs">
              {authLoading ? (
                <span className="text-[10px] text-slate-500 font-mono px-2.5 animate-pulse">Checking Sync...</span>
              ) : user ? (
                <div className="flex items-center gap-2">
                  <div className="flex flex-col text-right pl-2 leading-tight">
                    <span className="text-[9px] text-indigo-400 font-extrabold uppercase tracking-wider block">☁️ Cloud Synced</span>
                    <span className="text-[8px] text-slate-400 font-mono truncate max-w-[85px]">{user.email}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="p-1 px-2.5 bg-slate-900 hover:bg-rose-955/20 hover:text-rose-400 hover:border-rose-900/30 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-300 transition cursor-pointer flex items-center gap-1"
                    title="Sign Out of Secure Sync"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => signInWithGoogle().catch(() => {})}
                  className="px-3.5 py-1.5 bg-indigo-650 hover:bg-indigo-500 text-slate-100 rounded-lg text-[10px] font-bold uppercase tracking-wider transition active:scale-95 cursor-pointer flex items-center gap-1.5 shadow-md shadow-indigo-950/40 border border-indigo-550/30"
                  title="Sign In with Google for database sync"
                >
                  <LogIn className="w-3 h-3 text-indigo-300" />
                  <span>Google Cloud Sync</span>
                </button>
              )}
            </div>

            {/* Quick Experience Mode Switcher Switch button */}
            <div className="hidden lg:flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-850 text-xs">
              <span className="text-slate-500 text-[10px] font-bold uppercase pl-2">Vibe Selector:</span>
              <button
                onClick={() => setIsAdvancedMode(!isAdvancedMode)}
                className="px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-[11px] font-bold text-slate-200 transition active:scale-95 cursor-pointer flex items-center gap-1"
              >
                {isAdvancedMode ? <Sliders className="w-3.5 h-3.5 text-indigo-400" /> : <Sparkles className="w-3.5 h-3.5 text-emerald-400" />}
                <span>Switch to {isAdvancedMode ? "Beginner" : "Advanced"}</span>
              </button>
            </div>

            {/* Quick Balances segment */}
            <div className="flex items-center gap-4 bg-slate-950 p-2 rounded-xl border border-slate-850">
              
              <div className="px-3.5 py-1 text-left relative border-r border-slate-850">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Demo Bal</span>
                </div>
                <p className="text-xs font-black font-mono text-emerald-400">
                  {demoBalance !== null ? (
                    `$${demoBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  ) : (
                    "Unlinked"
                  )}
                </p>
                {linkedDemoId ? (
                  <span className="text-[8px] text-slate-500 block mt-0.5 font-mono truncate max-w-[85px]">{linkedDemoId}</span>
                ) : (
                  <span className="text-[8px] text-slate-600 block mt-0.5">Online Practice</span>
                )}
              </div>

              <div className="px-3.5 py-1 text-left relative">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Real Account</span>
                </div>
                <p className="text-xs font-black font-mono text-rose-400">
                  {realBalance !== null ? (
                    `$${realBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  ) : (
                    "Unlinked"
                  )}
                </p>
                {linkedRealId ? (
                  <span className="text-[8px] text-slate-500 block mt-0.5 font-mono truncate max-w-[85px]">{linkedRealId}</span>
                ) : (
                  <span className="text-[8px] text-slate-600 block mt-0.5">Unlinked Real</span>
                )}
              </div>

            </div>

          </div>

        </div>
      </header>

      {/* Main Core Platform Layout Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Five Beautiful Tabs Picker Buttons Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 bg-slate-900 max-w-lg md:max-w-xl p-1.5 rounded-2xl border border-slate-850 shadow-xl" id="nav-tabs-container">
          
          <button
            onClick={() => setActiveTab("home")}
            className={`flex-1 min-w-[75px] md:min-w-[90px] flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl transition cursor-pointer ${
              activeTab === "home"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/20"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>
          
          <button
            onClick={() => setActiveTab("analyze")}
            className={`flex-1 min-w-[75px] md:min-w-[90px] flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl transition cursor-pointer ${
              activeTab === "analyze"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/20"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <LineChart className="w-4 h-4" />
            <span>Analyze</span>
          </button>

          <button
            onClick={() => setActiveTab("journal")}
            className={`flex-1 min-w-[75px] md:min-w-[90px] flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl transition cursor-pointer ${
              activeTab === "journal"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/20"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Journal</span>
          </button>

          <button
            onClick={() => setActiveTab("coach")}
            className={`flex-1 min-w-[75px] md:min-w-[90px] flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl transition cursor-pointer ${
              activeTab === "coach"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/20"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Coach</span>
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`flex-1 min-w-[75px] md:min-w-[90px] flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl transition cursor-pointer ${
              activeTab === "settings"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/20"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>

        </div>

        {/* Tab Viewport Rendering */}
        <div className="space-y-6">
          
          {/* Tab 1: Home View */}
          {activeTab === "home" && (
            <HomeTab
              demoBalance={demoBalance}
              realBalance={realBalance}
              currentSymbol={currentSymbol}
              candles={liveCandles}
              isAdvancedMode={isAdvancedMode}
            />
          )}

          {/* Tab 2: Analyze View */}
          {activeTab === "analyze" && (
            <AnalyzeTab
              candles={liveCandles}
              currentSymbol={currentSymbol}
              currentInterval={currentInterval}
              onAssetChange={switchAsset}
              isLiveFeed={isLiveFeed}
              activeAccount={activeAccount}
              onUpdateBalance={handleUpdateBalance}
              onAddJournalEntry={handleAddJournalEntry}
              isAdvancedMode={isAdvancedMode}
            />
          )}

          {/* Tab 3: Journal View */}
          {activeTab === "journal" && (
            <JournalTab
              journalEntries={journalEntries}
              onAddJournalEntry={handleAddJournalEntry}
              openPositions={openPositions}
              tradeHistory={tradeHistory}
              statement={statement}
            />
          )}

          {/* Tab 4: Coach Chat Psychology View */}
          {activeTab === "coach" && (
            <AiCoachAndVoice
              entries={journalEntries}
              candles={liveCandles}
              currentSymbol={currentSymbol}
            />
          )}

          {/* Tab 5: Settings Setup View */}
          {activeTab === "settings" && (
            <SettingsTab
              isAdvancedMode={isAdvancedMode}
              setIsAdvancedMode={setIsAdvancedMode}
              accounts={accounts}
              activeAccountId={activeAccountId}
              onLink={linkAccount}
              onSelect={setActiveAccountId}
              onRemove={removeAccount}
              isConnected={isConnected}
              statusText={statusText}
            />
          )}

        </div>

      </main>

      {/* Footer Section */}
      <footer className="bg-slate-900 border-t border-slate-850 px-6 py-5 text-center text-slate-500 text-xs mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3">
          <p>© 2026 Deriv Smart Analyzer. Structured for high-performance safety & emotional trading discipline.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-350 cursor-pointer">Terms & Conditions</span>
            <span className="hover:text-slate-350 cursor-pointer">Privacy Safeguards</span>
            <span className="hover:text-slate-350 cursor-pointer">Deriv API Support</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
