import React, { useState, useMemo } from "react";
import { Sliders, ShieldAlert, CheckCircle, Calculator, ChevronRight, Scale } from "lucide-react";
import { DERIV_SYMBOLS } from "../data/symbols";

interface RiskCalculatorProps {
  currentSymbol: string;
  activeAccountBalance: number;
}

export default function RiskCalculator({ currentSymbol, activeAccountBalance }: RiskCalculatorProps) {
  const [balance, setBalance] = useState<string>(
    activeAccountBalance > 0 ? activeAccountBalance.toString() : "100"
  );
  const [riskPercent, setRiskPercent] = useState<number>(2); // Default to professional 2% risk rule
  const [stopLossDistance, setStopLossDistance] = useState<string>("500");
  const [leverage, setLeverage] = useState<number>(100);

  // Sync state if active account balance changes
  React.useEffect(() => {
    if (activeAccountBalance > 0) {
      setBalance(activeAccountBalance.toString());
    }
  }, [activeAccountBalance]);

  // Asset profiles for minimum contract calculations
  const activeAssetProfile = useMemo(() => {
    let matchedProfile = { minLot: 0.001, pipValueFactor: 1, leverageAllowed: 100 };
    
    // Assign typical values for Deriv assets
    if (currentSymbol.includes("75")) {
      matchedProfile = { minLot: 0.001, pipValueFactor: 1, leverageAllowed: 500 };
    } else if (currentSymbol.includes("100")) {
      matchedProfile = { minLot: 0.01, pipValueFactor: 0.1, leverageAllowed: 200 };
    } else if (currentSymbol.includes("BOOM") || currentSymbol.includes("CRASH")) {
      matchedProfile = { minLot: 0.1, pipValueFactor: 1, leverageAllowed: 1000 };
    } else if (currentSymbol.includes("STPF")) {
      matchedProfile = { minLot: 0.1, pipValueFactor: 10, leverageAllowed: 100 };
    } else if (currentSymbol.startsWith("frx")) {
      matchedProfile = { minLot: 0.01, pipValueFactor: 10, leverageAllowed: 500 }; // Standard Forex Mini-Lot
    }
    
    return matchedProfile;
  }, [currentSymbol]);

  const calculations = useMemo(() => {
    const balNum = parseFloat(balance) || 100;
    const maxRiskAmount = balNum * (riskPercent / 100);
    const slDist = parseFloat(stopLossDistance) || 10;

    // Sizing Formula: Lot Size = (Risk Amount) / (Stop Loss Distance * Pip Value Factor)
    const factor = activeAssetProfile.pipValueFactor;
    let computedLotSize = maxRiskAmount / (slDist * factor || 1);

    // Apply lower bounds based on asset profile constraints
    const lotSizeRecommendation = Math.max(activeAssetProfile.minLot, computedLotSize);
    const actualRiskWithMinLot = lotSizeRecommendation * slDist * factor;
    const isViolatingAllowedRisk = actualRiskWithMinLot > maxRiskAmount;

    return {
      maxRiskAmount,
      lotSizeRecommendation,
      actualRiskWithMinLot,
      isViolatingAllowedRisk,
      marginRequirement: (lotSizeRecommendation * balNum) / leverage,
    };
  }, [balance, riskPercent, stopLossDistance, activeAssetProfile, leverage]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl" id="deriv-position-risk-calculator">
      <div className="flex items-center gap-2 pb-4 border-b border-slate-800">
        <Calculator className="w-5 h-5 text-emerald-400" />
        <h2 className="text-lg font-bold text-slate-100">Anti-Blowout Calculator</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
        {/* Input Parameters Form */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 flex justify-between">
              <span>Capital Balance ($)</span>
              {activeAccountBalance > 0 && (
                <span className="text-[10px] text-emerald-500 font-bold">Linked Balance Loaded</span>
              )}
            </label>
            <input
              type="number"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="w-full bg-slate-950 text-slate-200 text-xs border border-slate-800 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 font-mono"
              placeholder="e.g. 50"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-medium text-slate-400">Risk per Trade (%)</label>
              <span className={`text-xs font-bold font-mono ${riskPercent > 3 ? "text-amber-400" : "text-emerald-400"}`}>
                {riskPercent}% ({riskPercent > 3 ? "Extreme" : "Professional Level"})
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0.5"
                max="10"
                step="0.5"
                value={riskPercent}
                onChange={(e) => setRiskPercent(parseFloat(e.target.value))}
                className="flex-1 accent-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">SL distance (ticks)</label>
              <input
                type="number"
                value={stopLossDistance}
                onChange={(e) => setStopLossDistance(e.target.value)}
                className="w-full bg-slate-950 text-slate-200 text-xs border border-slate-800 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 font-mono"
                placeholder="e.g. 500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Account Leverage</label>
              <select
                value={leverage}
                onChange={(e) => setLeverage(parseInt(e.target.value))}
                className="w-full bg-slate-950 text-slate-200 text-xs border border-slate-800 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 font-semibold"
              >
                <option value={50}>1:50</option>
                <option value={100}>1:100</option>
                <option value={200}>1:200</option>
                <option value={500}>1:500 (V75 Max)</option>
                <option value={1000}>1:1000</option>
              </select>
            </div>
          </div>
        </div>

        {/* Actionable Recommendations Output */}
        <div className="bg-slate-950 p-5 rounded-xl border border-slate-800/60 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase border-b border-slate-900 pb-2">
              POSITION ANALYSIS RECIPES
            </h3>

            {/* Calculations metrics */}
            <div className="space-y-3 font-mono">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Allowed max dollar loss:</span>
                <span className="font-bold text-slate-300">${calculations.maxRiskAmount.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Suggested safe lot size:</span>
                <span className="font-extrabold text-indigo-400 text-sm">
                  {calculations.lotSizeRecommendation.toFixed(3)}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Est. raw loss:</span>
                <span className={`font-bold ${calculations.isViolatingAllowedRisk ? "text-amber-400" : "text-emerald-400"}`}>
                  ${calculations.actualRiskWithMinLot.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Lot requirements:</span>
                <span className="text-slate-400">Min {activeAssetProfile.minLot} lots</span>
              </div>
            </div>
          </div>

          {/* Conditional alert banner based on calculations safety */}
          <div className="mt-4 pt-3 border-t border-slate-900">
            {calculations.isViolatingAllowedRisk ? (
              <div className="p-3 bg-rose-950/20 border border-rose-500/20 text-[11px] text-rose-400 rounded-lg flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Risk Overrun Alert!</strong> Your account is too small (${parseFloat(balance).toFixed(2)}) for an SL of {stopLossDistance} ticks at default minimum lot sizes. This trade is highly unsafe for your balance!
                </span>
              </div>
            ) : (
              <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 text-[11px] text-emerald-400 rounded-lg flex items-start gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Trade Size Cleared!</strong> Placing a lot of {calculations.lotSizeRecommendation.toFixed(3)} will preserve your capital buffer against drawdowns. Safe to enter!
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
