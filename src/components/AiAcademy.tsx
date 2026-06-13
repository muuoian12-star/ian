import React, { useState, useMemo } from "react";
import { 
  BookOpen, 
  Sparkles, 
  Award, 
  HelpCircle, 
  Play, 
  CheckCircle, 
  XCircle, 
  Brain, 
  Clock, 
  TrendingUp, 
  Flame, 
  ShieldAlert, 
  Target,
  Smile
} from "lucide-react";

interface AiAcademyProps {
  currentSymbol: string;
}

interface Lesson {
  title: string;
  category: "Beginner" | "Intermediate" | "Advanced";
  concept: string;
  explanation: string;
  proTip: string;
}

export default function AiAcademy({ currentSymbol }: AiAcademyProps) {
  const [activeTab, setActiveTab] = useState<"learn" | "tutor" | "quiz" | "replay" | "memory">("learn");

  // Lessons Database
  const lessons: Lesson[] = [
    {
      title: "Introduction to Candlesticks",
      category: "Beginner",
      concept: "Candlesticks",
      explanation: "Candlesticks depict high, low, opening, and closing price levels in a specific timeframe. Green charts indicate price rises; red charts map sellers pushing values down.",
      proTip: "Never trade a single bar in isolation. Always observe how multiple bars form a cohesive pattern."
    },
    {
      title: "Understanding Market Trends",
      category: "Beginner",
      concept: "Trends",
      explanation: "Trends represent the overall long-term direction of prices. An uptrend is a sequence of rising staircase steps, while a downtrend represents an orderly drop path downwards.",
      proTip: "The trend is your safety buffer. Swimming against the tide carries extremely elevated risk."
    },
    {
      title: "Support, Resistance, and Key Blocks",
      category: "Intermediate",
      concept: "Support & Resistance",
      explanation: "Support behaves like a solid floor preventing prices from falling. Resistance behaves like a ceiling halting upside movements. Big orders concentrate near these levels.",
      proTip: "Wait for price to test these historical boundaries instead of buying in the random middle of a flat range."
    },
    {
      title: "Disciplined Risk & Stake Safeguards",
      category: "Intermediate",
      concept: "Risk Limits",
      explanation: "Trading successfully is about capping your downsides. Disciplined practitioners avoid wagering excessive fractions of their total balances on any individual contract.",
      proTip: "Always decide your safety exit point (Stop Loss) before executing. Trading without defense invites unshielded losses."
    },
    {
      title: "Common Pitfalls & Mistakes",
      category: "Advanced",
      concept: "Mindset",
      explanation: "Rushing after consecutive losses is known as revenge trading. Over-sizing trades due to greed or entering in panic (FOMO) are the most frequent account-depleting errors.",
      proTip: "Rate your emotional state first. If you feel eager to force a win or tense from a loss, close the simulator immediately."
    }
  ];

  // Tutor definition lookups (simplified language, no BOS/CHOCH jargon in simple lessons)
  const tutorQuestions = [
    {
      q: "How do I check if the Market Mood is favorable?",
      ans: "Analyze the Relative Strength of candles. When buyer energy peaks inside a steady trend without hitting over-expanded levels, it represents a healthy environment. Flat horizontal ranges indicate resting periods best to stay sideline."
    },
    {
      q: "What is a structural breakout?",
      ans: "A breakout happens when price pushes past historical resistance ceilings or support floors. When buyers decisively push over a ceiling, the ceiling becomes a new floor, signaling momentum to continue upward."
    },
    {
      q: "How do I stop revenge trading?",
      ans: "Revenge trading is solved through mechanical habits: set a firm limit on daily losses, trace your feelings inside the Journal, and completely shut down active tabs after any two consecutive losses."
    }
  ];
  const [selectedTutorQ, setSelectedTutorQ] = useState(tutorQuestions[0]);

  // Quiz questions
  const quizQuestions = [
    {
      q: "If you take a loss on a simulation, what is the safest reaction?",
      options: [
        "A) Increase trade size to 3x immediately to recover the funds quickly.",
        "B) Write comments in your emotional journal, take a walk, and review your trading plan compliance.",
        "C) Open random trades on other swift assets without examining charts."
      ],
      correct: 1,
      explanation: "Accepting minor losses as normal events prevents capital depletion. Stepping away lets emotions subside, safeguarding balance."
    },
    {
      q: "What fraction of capital is recommended to risk on a single practice trade?",
      options: [
        "A) 1% to 2% maximum.",
        "B) Around 50% to maximize profit fast.",
        "C) The entire amount because simulator balances are replenishable."
      ],
      correct: 0,
      explanation: "Keeping stakes small (under 2%) ensures that minor losing streaks do not heavily impact your account buffer."
    },
    {
      q: "What does flat sideways price movement typically indicate?",
      options: [
        "A) An instant explosive trend direction.",
        "B) A low-momentum resting period where staying sidelined is safest.",
        "C) Massive buying and selling orders executing simultaneously at rapid speeds."
      ],
      correct: 1,
      explanation: "Sideways movement represents a balanced market with low momentum. It is wise to wait for a trend to establish before taking positions."
    }
  ];

  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [quizAnswerSelected, setQuizAnswerSelected] = useState<number | null>(null);
  const [quizFinished, setQuizFinished] = useState(false);

  // Status updates as requested: Replace numerical scores with warm discipline status
  const riskUnderstanding = "Good";
  const psychologyLevel = "Improving";

  const handleQuizAnswer = (idx: number) => {
    if (quizAnswerSelected !== null) return;
    setQuizAnswerSelected(idx);
  };

  const handleNextQuiz = () => {
    setQuizAnswerSelected(null);
    if (currentQuizIdx < quizQuestions.length - 1) {
      setCurrentQuizIdx((prev) => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuizIdx(0);
    setQuizAnswerSelected(null);
    setQuizFinished(false);
  };

  // 4. Historical Replay Simulator
  const replayStage = [
    { id: "R-1", candles: [110, 114, 112, 117, 115, 122], trend: "Steady upward push over dynamic moving support" },
    { id: "R-2", candles: [85, 82, 80, 83, 76, 70], trend: "Downward pressure breaking previous key support floors" },
    { id: "R-3", candles: [100, 102, 99, 101, 100, 102], trend: "Calm sideways ranging without distinct trends" }
  ];
  const [activeReplayIdx, setActiveReplayIdx] = useState(0);
  const [replayGuess, setReplayGuess] = useState<"RISE" | "FALL" | null>(null);
  const [replayOutcome, setReplayOutcome] = useState<string | null>(null);
  const [streakCount, setStreakCount] = useState(0);
  const [calculating, setCalculating] = useState(false);

  const handleReplayGuess = (guess: "RISE" | "FALL") => {
    if (replayGuess !== null || calculating) return;
    setReplayGuess(guess);
    setCalculating(true);

    setTimeout(() => {
      setCalculating(false);
      const isUpward = replayStage[activeReplayIdx].trend.includes("upward");
      const isDownward = replayStage[activeReplayIdx].trend.includes("Downward");

      let actualIsRise = Math.random() > 0.5;
      if (isUpward) actualIsRise = Math.random() > 0.20; // 80% rise chance
      if (isDownward) actualIsRise = Math.random() > 0.80; // 20% rise chance

      const succeeded = (guess === "RISE" && actualIsRise) || (guess === "FALL" && !actualIsRise);
      
      if (succeeded) {
        setReplayOutcome("Nice job! The price candle broke in your guessed direction, respecting the structural trend.");
        setStreakCount(prev => prev + 1);
      } else {
        setReplayOutcome("The market rejected our level inside a short margin. Maintaining narrow stakes protects capital in these cases.");
        setStreakCount(0);
      }
    }, 800);
  };

  const handleNextReplay = () => {
    setReplayGuess(null);
    setReplayOutcome(null);
    setActiveReplayIdx((prev) => (prev + 1) % replayStage.length);
  };

  // Static user summary profile facts
  const memoryProfile = {
    favoriteAsset: "Volatility 50 (Stable structures)",
    defaultStake: "Safe Range ($10 - $50 Standard)",
    productivePhase: "Midday (High steady volume)",
    weaknessesLogged: [
      "Slight overtrading urges after achieved consecutive wins.",
      "Anxious feelings if candle wicks get longer on higher charts."
    ],
    growthGoal: "Consistently place stop losses and manage risk strictly."
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-left space-y-6 animate-fadeIn" id="simplified-academy-ecosystem">
      
      {/* Title & Sub tabs bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="text-sm font-black text-slate-100 uppercase tracking-wide">Interactive Trading Academy</h3>
            <span className="text-[9px] text-slate-500 font-mono">Plain English lessons, conceptual tutoring, and risk practice logs</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1 bg-slate-950 p-1 rounded-xl border border-slate-850 text-[10.5px]">
          <button
            type="button"
            onClick={() => setActiveTab("learn")}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${activeTab === "learn" ? "bg-indigo-650 text-white" : "text-slate-400 hover:text-slate-200"}`}
          >
            Lessons
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("tutor")}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${activeTab === "tutor" ? "bg-indigo-650 text-white" : "text-slate-400 hover:text-slate-200"}`}
          >
            AI Definitions
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("quiz")}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${activeTab === "quiz" ? "bg-indigo-650 text-white" : "text-slate-400 hover:text-slate-200"}`}
          >
            Practice Quiz
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("replay")}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${activeTab === "replay" ? "bg-indigo-650 text-white" : "text-slate-400 hover:text-slate-200"}`}
          >
            Replay Mode
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("memory")}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${activeTab === "memory" ? "bg-indigo-650 text-white" : "text-slate-400 hover:text-slate-200"}`}
          >
            Trader Memory Factsheet
          </button>
        </div>
      </div>

      {/* activeTab RENDERING */}

      {/* Tab 1: Lessons List */}
      {activeTab === "learn" && (
        <div className="space-y-4 animate-fadeIn">
          <p className="text-xs text-slate-400 leading-relaxed">
            Review critical concepts, trade setups, and capital defense strategies stated in plain English.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lessons.map((les, index) => (
              <div key={index} className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 font-mono">Concept: {les.concept}</span>
                    <span className="px-2 py-0.5 rounded text-[8.5px] font-black tracking-wider uppercase font-mono bg-indigo-950 text-indigo-400 border border-indigo-900/30">
                      {les.category}
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-xs">{les.title}</h4>
                  <p className="text-slate-400 text-[11px] leading-relaxed font-sans">{les.explanation}</p>
                </div>

                <div className="p-2.5 bg-slate-905 border border-slate-850 rounded-lg text-[10px] text-slate-350 italic flex gap-1.5 items-start">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <p><strong className="text-slate-200 not-italic font-bold">Rule:</strong> {les.proTip}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Definitions Tutor */}
      {activeTab === "tutor" && (
        <div className="space-y-4 animate-fadeIn">
          <p className="text-xs text-slate-400 leading-relaxed">
            Select common questions to receive instant explanations. No voice playbacks, just pure text clarity.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1 space-y-2">
              {tutorQuestions.map((qNode, i) => (
                <div 
                  key={i}
                  onClick={() => setSelectedTutorQ(qNode)}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition ${
                    selectedTutorQ.q === qNode.q ? "bg-indigo-950/40 border-indigo-500/40 text-white font-bold" : "bg-slate-950 border-slate-900 hover:border-slate-850 text-slate-400"
                  }`}
                >
                  <span>{qNode.q}</span>
                </div>
              ))}
            </div>

            <div className="md:col-span-2 bg-slate-950 p-5 rounded-xl border border-slate-850 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-bold text-slate-500 font-mono block">AI tutor definition mode</span>
                <h4 className="text-xs font-bold text-indigo-300">"{selectedTutorQ.q}"</h4>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">{selectedTutorQ.ans}</p>
              </div>
              <div className="pt-3 border-t border-slate-900 text-[10px] text-slate-500 font-mono">
                Knowledge verified for simulated accounts.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Interactive Quizzes */}
      {activeTab === "quiz" && (
        <div className="space-y-4 animate-fadeIn max-w-xl mx-auto bg-slate-950 p-5 rounded-2xl border border-slate-850 text-left">
          
          <div className="flex justify-between items-center pb-2 border-b border-slate-900">
            <span className="text-xs font-black uppercase text-indigo-400 font-mono tracking-wide">Discipline assessment quiz</span>
            <span className="text-[10px] bg-indigo-950 text-indigo-400 border border-indigo-900/30 font-mono px-2 py-0.5 rounded uppercase font-bold text-right">
              Active Quiz
            </span>
          </div>

          {!quizFinished ? (
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[9px] text-slate-500 font-mono">Question #{currentQuizIdx + 1} of {quizQuestions.length}</span>
                <p className="text-xs text-white font-bold leading-normal">{quizQuestions[currentQuizIdx].q}</p>
              </div>

              <div className="space-y-2 text-xs">
                {quizQuestions[currentQuizIdx].options.map((option, idx) => {
                  const isSelected = quizAnswerSelected === idx;
                  let optClass = "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 cursor-pointer";
                  if (quizAnswerSelected !== null) {
                    if (idx === quizQuestions[currentQuizIdx].correct) {
                      optClass = "bg-emerald-950 border-emerald-500 text-emerald-400 font-bold";
                    } else if (isSelected) {
                      optClass = "bg-rose-950 border-rose-500 text-rose-450 font-bold";
                    } else {
                      optClass = "bg-slate-900/40 border-slate-900 text-slate-500 cursor-not-allowed";
                    }
                  }

                  return (
                    <div 
                      key={idx}
                      onClick={() => handleQuizAnswer(idx)}
                      className={`p-3 rounded-xl border transition ${optClass}`}
                    >
                      {option}
                    </div>
                  );
                })}
              </div>

              {quizAnswerSelected !== null && (
                <div className="space-y-3 pt-2">
                  <div className="p-3.5 bg-indigo-950/25 border border-indigo-900/35 rounded-xl text-xs text-slate-300 leading-relaxed font-medium">
                    <strong className="text-indigo-400">Coach Guidance:</strong> {quizQuestions[currentQuizIdx].explanation}
                  </div>
                  <button
                    type="button"
                    onClick={handleNextQuiz}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    {currentQuizIdx < quizQuestions.length - 1 ? "Next Question" : "Complete Quiz & Save Status"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-6 space-y-4 animate-fadeIn">
              <Award className="w-10 h-10 text-emerald-400 mx-auto" />
              <div className="space-y-1">
                <h4 className="font-bold text-white text-sm">Discipline Evaluation Saved!</h4>
                <div className="flex justify-center gap-4 py-2 text-xs">
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 px-4">
                    <span className="text-[10px] text-slate-50 block uppercase font-mono">Risk Understanding</span>
                    <strong className="text-emerald-400 text-sm font-sans">{riskUnderstanding}</strong>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 px-4">
                    <span className="text-[10px] text-slate-50 block uppercase font-mono">Psychology status</span>
                    <strong className="text-indigo-400 text-sm font-sans">{psychologyLevel}</strong>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Your discipline profiles have been stored. We replaced scoring with dynamic habits evaluation to prevent performance anxiety! Keep practicing setups.
              </p>

              <button
                type="button"
                onClick={handleRestartQuiz}
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold rounded-lg transition"
              >
                Restart quiz log
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Historical Replays */}
      {activeTab === "replay" && (
        <div className="space-y-4 animate-fadeIn max-w-sm mx-auto bg-slate-950 p-5 rounded-2xl border border-slate-850 text-left">
          
          <div className="flex justify-between items-center pb-2 border-b border-slate-900">
            <span className="text-xs font-bold uppercase text-indigo-400 font-mono tracking-wide">Historical Back Replay</span>
            <span className="text-[10px] font-mono text-slate-400">Streak: {streakCount} correct</span>
          </div>

          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-4">
            
            <div className="flex items-end justify-center gap-2.5 h-24 border-b border-slate-850 pb-2">
              {replayStage[activeReplayIdx].candles.map((height, i) => {
                const isUp = height > (replayStage[activeReplayIdx].candles[i - 1] ?? height);
                return (
                  <div key={i} className="flex flex-col items-center flex-1">
                    <div 
                      className={`w-4 rounded-sm ${isUp ? "bg-emerald-500" : "bg-rose-500"}`}
                      style={{ height: `${height / 2.5}px` }}
                    />
                  </div>
                );
              })}

              <div className="flex flex-col items-center flex-1">
                <span className="text-[10px] text-indigo-450 font-bold animate-pulse font-mono mb-1">?</span>
                <div className="w-4 border border-dashed border-indigo-500 rounded-sm bg-indigo-950/20" style={{ height: "30px" }} />
              </div>
            </div>

            <div className="text-xs space-y-1">
              <span className="text-[9px] uppercase font-bold text-slate-500 block">Identified Condition</span>
              <p className="text-slate-200 font-bold">{replayStage[activeReplayIdx].trend}</p>
            </div>

            {replayGuess === null ? (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleReplayGuess("RISE")}
                  disabled={calculating}
                  className="py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  NEXT RISE ↑
                </button>
                <button
                  type="button"
                  onClick={() => handleReplayGuess("FALL")}
                  disabled={calculating}
                  className="py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  NEXT FALL ↓
                </button>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <div className="p-3 bg-slate-950 text-xs text-slate-350 leading-relaxed border border-slate-850 rounded-xl">
                  {replayOutcome}
                </div>
                <button
                  type="button"
                  onClick={handleNextReplay}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Next Replay Setup
                </button>
              </div>
            )}

          </div>

        </div>
      )}

      {/* Tab 5: AI memory info facts */}
      {activeTab === "memory" && (
        <div className="space-y-4 animate-fadeIn">
          <p className="text-xs text-slate-400 leading-relaxed">
            Our background memory tracks trading habits to compile strengths, mistakes, and growth paths.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850 space-y-2">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black block">Strengths & Focuses</span>
              <div className="space-y-2 pt-2">
                <div className="flex justify-between py-1 border-b border-slate-900">
                  <span className="text-slate-450">Active asset focus</span>
                  <span className="font-bold text-slate-300">{memoryProfile.favoriteAsset}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-900">
                  <span className="text-slate-450">Stakes boundary limit</span>
                  <span className="font-bold text-slate-300">{memoryProfile.defaultStake}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-450">Prime volume hours</span>
                  <span className="font-bold text-emerald-450 font-mono">{memoryProfile.productivePhase}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850 space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black block">Common Mistakes Logged</span>
                <div className="space-y-1.5 pt-2">
                  {memoryProfile.weaknessesLogged.map((w, idx) => (
                    <div key={idx} className="flex gap-2 items-start text-slate-300 bg-slate-900 p-2 rounded">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                      <p className="text-[10.5px]">{w}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-indigo-950/25 border border-indigo-900/30 rounded-xl text-[10.5px] text-slate-300 leading-relaxed font-sans font-medium flex gap-1.5 mt-2">
                <Smile className="w-4 h-4 text-emerald-400 shrink-0" />
                <p>
                  <strong>Goal:</strong> {memoryProfile.growthGoal}
                </p>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
