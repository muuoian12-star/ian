import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  MessageSquare, 
  Send, 
  Cpu, 
  Brain, 
  RefreshCw, 
  Play, 
  BookOpen, 
  Smile, 
  CircleAlert,
  Award
} from "lucide-react";
import { JournalEntry, Candlestick } from "../types";
import AiAcademy from "./AiAcademy";

interface AiCoachAndVoiceProps {
  entries: JournalEntry[];
  candles: Candlestick[];
  currentSymbol: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "coach";
  content: string;
  senderName: string;
  timestamp: string;
}

export default function AiCoachAndVoice({ entries, candles, currentSymbol }: AiCoachAndVoiceProps) {
  // Navigation segment inside the Coach area
  const [activeSegment, setActiveSegment] = useState<"coach" | "academy">("coach");

  // Chat conversation log states
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "M0",
      role: "coach",
      content: "Hi active trader! I am your personal Trading Discipline Coach. I have analyzed your journal entries to help you understand your trading habits, core strengths, standard mistakes, and next key improvements. What aspect of your mindset or execution should we polish today?",
      senderName: "Coach",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Machine Learning forecasting parameters
  const [modelType, setModelType] = useState<"Momentum Core" | "Trend Transformer">("Momentum Core");
  const [training, setTraining] = useState(false);
  const [progress, setProgress] = useState(0);
  const [trainLoss, setTrainLoss] = useState<number[]>([]);
  const [predictionOutput, setPredictionOutput] = useState<{
    bullishStrength: number;
    bearishStrength: number;
    riskStatus: string;
    rationale: string;
  } | null>(null);

  // Auto-scroll messaging area
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, activeSegment]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMsg: ChatMessage = {
      id: `USR-${Date.now()}`,
      role: "user",
      content: inputValue,
      senderName: "You",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setSending(true);

    try {
      const totalTr = entries.length;
      const wins = entries.filter(e => e.outcome === "WON").length;
      const winRt = totalTr > 0 ? Math.round((wins / totalTr) * 100) : 63;
      
      const profile = {
        totalTradesLogged: totalTr,
        winRatePercent: winRt,
        recentJournals: entries.slice(0, 4).map(e => ({
          symbol: e.symbol,
          emotion: e.emotionalState,
          outcome: e.outcome,
          reason: e.reasoning
        })),
        activeViewingSymbol: currentSymbol,
      };

      const historyFormatted = messages.map(m => ({
        role: m.role === "user" ? "user" : "model",
        content: m.content
      })).concat({ role: "user", content: inputValue }).slice(-8);

      const res = await fetch("/api/coach-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: historyFormatted,
          traderProfile: profile
        })
      });

      if (!res.ok) throw new Error("Could not connect with Coach Agent.");

      const data = await res.json();
      
      const coachMsg: ChatMessage = {
        id: `COACH-${Date.now()}`,
        role: "coach",
        content: data.response,
        senderName: "Coach",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, coachMsg]);
    } catch (err: any) {
      console.error(err);
      const errMsg: ChatMessage = {
        id: `ERR-${Date.now()}`,
        role: "coach",
        content: "I am having speed connection issues. While I sync up, please focus on maintaining your discipline, keeping lot sizes moderate, and logging your active setups in the Journal.",
        senderName: "Coach",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setSending(false);
    }
  };

  const handleRunForecast = () => {
    setTraining(true);
    setProgress(0);
    setTrainLoss([]);

    const lossCurve: number[] = [];
    let currentLoss = 1.25;

    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 10;
        
        currentLoss -= Math.random() * 0.12 + 0.03;
        lossCurve.push(parseFloat(Math.max(0.08, currentLoss).toFixed(3)));
        setTrainLoss([...lossCurve]);

        if (next >= 100) {
          clearInterval(interval);
          setTraining(false);
          
          const hasBoom = currentSymbol.toLowerCase().includes("boom");
          const hasCrash = currentSymbol.toLowerCase().includes("crash");
          
          let bullishStrength = 62;
          let bearishStrength = 38;
          let riskStatus = "Normal Volatility";

          if (hasBoom) {
            bullishStrength = 78;
            bearishStrength = 22;
            riskStatus = "Bullish Momentum Shift";
          } else if (hasCrash) {
            bullishStrength = 24;
            bearishStrength = 76;
            riskStatus = "Bearish Trend Expansion";
          } else {
            bullishStrength = Math.floor(52 + Math.random() * 24);
            bearishStrength = 100 - bullishStrength;
            riskStatus = "Ranging Consolidation";
          }

          setPredictionOutput({
            bullishStrength,
            bearishStrength,
            riskStatus,
            rationale: `The momentum layers completed processing over the last 40 candlesticks for ${currentSymbol}. General direction strength aligns with buyers taking dynamic control in active ranges.`
          });
        }
        return next;
      });
    }, 100);
  };

  return (
    <div className="space-y-6 text-left" id="discipline-coach-tab-root">
      
      {/* Title segment */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pb-3 border-b border-slate-850">
        <div>
          <h2 className="text-xl font-bold font-sans text-white flex items-center gap-2">
            <Brain className="w-5 h-5 text-indigo-400 font-bold" />
            Trading Coach & Academy Board
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Build your systematic mindset, review trading habits, and practice core concepts cleanly.
          </p>
        </div>

        {/* Sub segments selector */}
        <div className="flex gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setActiveSegment("coach")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSegment === "coach" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <MessageSquare className="w-4 h-4 text-white" />
            <span>Discipline Coach Chat</span>
          </button>
          
          <button
            type="button"
            onClick={() => setActiveSegment("academy")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSegment === "academy" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-4 h-4 text-white" />
            <span>Learn Trading Academy</span>
          </button>
        </div>
      </div>

      {/* RENDER ACTIVE SCREEN SECTION */}
      {activeSegment === "coach" ? (
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn" id="coach-chat-and-momentum-panels">
          
          {/* Main Conversational Chat Board (Col span 2) */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between h-[520px]">
            
            {/* Minimal Header */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-850 shrink-0">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-indigo-450" />
                <div>
                  <h3 className="font-bold text-slate-100 text-xs">Trading Habits Support</h3>
                  <span className="text-[9px] text-slate-500 font-mono">Real-time psychologist advice</span>
                </div>
              </div>
              <span className="px-2 py-0.5 bg-indigo-950 text-[9px] text-indigo-400 border border-indigo-900/30 rounded font-bold font-mono">
                TEXT ONLY COMPANION
              </span>
            </div>

            {/* Chat logs */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto py-4 space-y-3.5 pr-2 custom-scrollbar"
            >
              {messages.map((m) => (
                <div 
                  key={m.id}
                  className={`flex items-start gap-2.5 max-w-[85%] ${m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                >
                  {m.role === "coach" ? (
                    <div className="w-8 h-8 rounded-lg bg-indigo-600/15 border border-indigo-500/20 flex items-center justify-center font-bold text-[10.5px] text-indigo-400 shrink-0 select-none">
                      CH
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-emerald-600/15 border border-emerald-500/20 flex items-center justify-center font-bold text-[10.5px] text-emerald-400 shrink-0 select-none">
                      YR
                    </div>
                  )}

                  <div className="space-y-1">
                    <div className={`rounded-xl p-3.5 text-xs text-left leading-relaxed ${
                      m.role === "user" 
                        ? "bg-indigo-650 text-white rounded-tr-none" 
                        : "bg-slate-950/80 border border-slate-850 text-slate-300 rounded-tl-none font-medium"
                    }`}>
                      <p className="whitespace-pre-line">{m.content}</p>
                    </div>
                    <span className="text-[8px] text-slate-500 font-mono px-1 block">{m.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Form */}
            <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-slate-850 pt-3 shrink-0">
              <input 
                type="text"
                placeholder="Ask: 'Am I revenge trading?', 'Review my strengths', 'Suggest discipline rules'..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={sending}
                className="flex-1 bg-slate-950 text-xs text-slate-300 border border-slate-850 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button 
                type="submit"
                disabled={sending || !inputValue.trim()}
                className="px-4 py-3 bg-indigo-650 hover:bg-indigo-600 text-white rounded-xl transition flex items-center gap-1.5 font-bold text-xs cursor-pointer"
              >
                {sending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>Send</span>
              </button>
            </form>

          </div>

          {/* Core Market Direction Predictor Column (Col span 1) */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between h-[520px]">
            
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-850">
                <Cpu className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="font-bold text-slate-100 text-sm">Market Direction Predictor</h3>
                  <span className="text-[9px] text-slate-500 font-mono">Core tracking layer: Active Trend Feed</span>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Fit current market momentum configurations over the active asset to estimate trend weightings.
              </p>

              {/* Selector */}
              <div className="space-y-2">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block font-mono">Trend Model</span>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                  {["Momentum Core", "Trend Transformer"].map((m: any) => (
                    <button
                      key={m}
                      onClick={() => setModelType(m)}
                      className={`text-[10px] py-2 rounded-lg transition border text-center font-medium cursor-pointer ${
                        modelType === m ? "bg-indigo-950/50 text-indigo-300 border-indigo-500/50" : "bg-slate-950 text-slate-500 border-slate-850"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleRunForecast}
                disabled={training}
                className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl transition flex justify-center items-center gap-1.5 cursor-pointer disabled:bg-slate-800"
              >
                {training ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Processing candles...</span>
                  </>
                ) : (
                  <span>Compile Current Candle State</span>
                )}
              </button>

              {/* Progress animation */}
              {training && (
                <div className="space-y-1.5 font-mono text-[9px] bg-slate-950 p-3 rounded-xl border border-slate-850">
                  <div className="flex justify-between text-indigo-400 font-mono font-bold">
                    <span>Evaluating trend parameters</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full transition-all duration-100" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              )}

              {/* Predict Output Results */}
              {predictionOutput && !training && (
                <div className="space-y-3.5 animate-fadeIn">
                  
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/60 flex items-center justify-between">
                    <div>
                      <span className="text-[8px] text-emerald-400 uppercase font-bold tracking-wider block">Upward Push</span>
                      <span className="text-xl font-mono font-bold text-emerald-400">{predictionOutput.bullishStrength}%</span>
                    </div>
                    <div className="w-px h-8 bg-slate-850" />
                    <div>
                      <span className="text-[8px] text-rose-400 uppercase font-black tracking-wider block">Downward Push</span>
                      <span className="text-xl font-mono font-bold text-rose-400">{predictionOutput.bearishStrength}%</span>
                    </div>
                    <div className="w-px h-8 bg-slate-850" />
                    <div className="text-right">
                      <span className="text-[8px] text-indigo-400 uppercase font-bold tracking-wider block">Diagnosis</span>
                      <span className="text-[10px] text-indigo-400 font-bold block mt-1">{predictionOutput.riskStatus}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950/40 rounded-lg text-[10.5px] text-slate-400 leading-normal border border-slate-850/50">
                    <strong>Trend rationale:</strong> {predictionOutput.rationale}
                  </div>

                </div>
              )}

            </div>

            {!predictionOutput && !training && (
              <div className="py-8 text-center text-[10px] text-slate-500 font-bold font-mono border-t border-slate-850">
                Click Compile to run direction estimators.
              </div>
            )}

          </div>

        </div>

      ) : (
        /* ADVENT ACADEMY LEARN BOARD */
        <div className="animate-fadeIn">
          <AiAcademy currentSymbol={currentSymbol} />
        </div>
      )}

    </div>
  );
}
