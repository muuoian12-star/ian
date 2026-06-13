import React, { useState } from "react";
import PortfolioDashboard from "./PortfolioDashboard";
import TradingJournal from "./TradingJournal";
import AiTradeDoctor from "./AiTradeDoctor";
import { JournalEntry } from "../types";
import { BookOpen, HeartPulse, ClipboardList, Database, Award, HelpCircle } from "lucide-react";

interface JournalTabProps {
  journalEntries: JournalEntry[];
  onAddJournalEntry: (entry: JournalEntry) => void;
  openPositions?: any[];
  tradeHistory?: any[];
  statement?: any[];
}

export default function JournalTab({
  journalEntries,
  onAddJournalEntry,
  openPositions = [],
  tradeHistory = [],
  statement = []
}: JournalTabProps) {
  // Experience sub tab state inside Journal area
  const [subTab, setSubTab] = useState<"doctor" | "history">("doctor");

  return (
    <div className="space-y-6 animate-fadeIn" id="discipline-journal-tab-root">
      
      {/* Tab Header explanation */}
      <div className="text-left pb-2 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-slate-850 pb-4">
        <div>
          <h2 className="text-xl font-bold font-sans text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400 font-black" />
            MetaTrader & Psychology Journal Hub
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            "Market analysis measures price; psychological analysis measures the trader." Audit your actions and connect MT5 statements.
          </p>
        </div>

        {/* Sub Navigation */}
        <div className="flex gap-2 bg-slate-900 border border-slate-800 p-1 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setSubTab("doctor")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              subTab === "doctor" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <HeartPulse className="w-4 h-4" />
            <span>AI Trade Doctor & MT5 Connections</span>
          </button>
          
          <button
            type="button"
            onClick={() => setSubTab("history")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              subTab === "history" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Manual Trading Journals</span>
          </button>
        </div>
      </div>

      {/* Render subTab 1: AI Trade Doctor and MT5 connector */}
      {subTab === "doctor" && (
        <div className="space-y-6 animate-fadeIn">
          <AiTradeDoctor 
            localEntries={journalEntries} 
            openPositions={openPositions}
            tradeHistory={tradeHistory}
            statement={statement}
          />
        </div>
      )}

      {/* Render subTab 2: Manual journals + portfolio metrics */}
      {subTab === "history" && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Portfolio Health and Mistakes Dashboard */}
          <PortfolioDashboard
            entries={journalEntries}
            resolvedTrades={[]}
            onAddJournalEntry={onAddJournalEntry}
          />

          {/* Detailed Logs and Review form */}
          <TradingJournal
            entries={journalEntries}
            onAddEntry={onAddJournalEntry}
          />

        </div>
      )}

    </div>
  );
}
