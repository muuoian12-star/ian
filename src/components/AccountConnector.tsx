import React, { useState } from "react";
import { DerivAccount } from "../types";
import { Link2, Trash2, ShieldAlert, CheckCircle, Info, Landmark, HelpCircle, Activity } from "lucide-react";

interface AccountConnectorProps {
  accounts: DerivAccount[];
  activeAccountId: string | null;
  onLink: (token: string, nickname: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  onSelect: (loginid: string) => void;
  onRemove: (loginid: string) => void;
  isConnected: boolean;
  statusText: string;
}

export default function AccountConnector({
  accounts,
  activeAccountId,
  onLink,
  onSelect,
  onRemove,
  isConnected,
  statusText,
}: AccountConnectorProps) {
  const [token, setToken] = useState("");
  const [nickname, setNickname] = useState("");
  const [isLinking, setIsLinking] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  // Split accounts into Demo (isVirtual === true) and Real (isVirtual === false)
  const dAccount = accounts.filter((a) => a.isVirtual);
  const rAccount = accounts.filter((a) => !a.isVirtual);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;

    setIsLinking(true);
    setFeedback(null);
    try {
      const res = await onLink(token.trim(), nickname.trim() || "My Account");
      if (res.success) {
        setToken("");
        setNickname("");
        setFeedback({ type: "success", text: res.message });
      } else {
        setFeedback({ type: "error", text: res.error || "Linking failed." });
      }
    } catch (err: any) {
      setFeedback({ type: "error", text: err.message || "An error occurred." });
    } finally {
      setIsLinking(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl" id="deriv-account-connector">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pb-5 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold font-sans text-slate-100 flex items-center gap-2">
            <Landmark className="w-5 h-5 text-emerald-500" />
            Deriv Account Linker
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Connect your Deriv portfolio via API token to sync demo and real balances in real-time.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-full border border-slate-800 text-xs">
          <span className={`w-2.5 h-2.5 rounded-full ${isConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
          <span className="font-mono text-slate-300">{statusText}</span>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
        {/* Left Column: Accounts List & Balance */}
        <div className="space-y-6">
          <h3 className="text-sm font-semibold text-slate-300 tracking-wider uppercase">Linked Portfolios</h3>

          {accounts.length === 0 ? (
            <div className="bg-slate-950 rounded-xl p-6 border border-dashed border-slate-800 text-center text-slate-500">
              <Info className="w-8 h-8 mx-auto text-slate-600 mb-2" />
              <p className="text-sm leading-relaxed">No accounts linked yet.</p>
              <p className="text-xs text-slate-600 mt-1">
                Enter your Deriv API token on the right to sync your balances.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Demo Accounts Section */}
              {dAccount.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-emerald-400 tracking-wider">DEMO ACCOUNTS (Virtual)</div>
                  {dAccount.map((acc) => (
                    <div
                      key={acc.loginid}
                      onClick={() => onSelect(acc.loginid)}
                      className={`group flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                        activeAccountId === acc.loginid
                          ? "bg-emerald-950/40 border-emerald-500/50 shadow-lg shadow-emerald-950/20"
                          : "bg-slate-950/50 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-900/30 flex items-center justify-center text-emerald-400 font-bold border border-emerald-500/20">
                          VT
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-200">{acc.name}</p>
                          <p className="text-xs font-mono text-slate-500">{acc.loginid}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-base font-bold font-mono text-emerald-400">
                            {acc.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                          <p className="text-xs font-semibold text-slate-500 uppercase">{acc.currency}</p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemove(acc.loginid);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-900 transition-all"
                          title="Remove balance link"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Real Accounts Section */}
              {rAccount.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-semibold text-rose-400 tracking-wider">REAL ACCOUNTS</div>
                  {rAccount.map((acc) => (
                    <div
                      key={acc.loginid}
                      onClick={() => onSelect(acc.loginid)}
                      className={`group flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                        activeAccountId === acc.loginid
                          ? "bg-rose-950/40 border-rose-500/50 shadow-lg shadow-rose-950/20"
                          : "bg-slate-950/50 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-rose-900/30 flex items-center justify-center text-rose-400 font-bold border border-rose-500/20">
                          CR
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-200">{acc.name}</p>
                          <p className="text-xs font-mono text-slate-500">{acc.loginid}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-base font-bold font-mono text-rose-400">
                            {acc.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                          <p className="text-xs font-semibold text-slate-500 uppercase">{acc.currency}</p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemove(acc.loginid);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-900 transition-all"
                          title="Remove balance link"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Connection Form & Token Guide */}
        <div className="space-y-5 bg-slate-950 p-5 rounded-xl border border-slate-800/80">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-200">Sync New Account</h3>
            <button
              type="button"
              onClick={() => setShowGuide(!showGuide)}
              className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition"
            >
              <HelpCircle className="w-4 h-4" />
              {showGuide ? "Hide Guide" : "How to get token?"}
            </button>
          </div>

          {showGuide && (
            <div className="bg-slate-900/80 rounded-lg p-4 text-xs text-slate-300 space-y-2 border border-slate-800 leading-relaxed animate-fadeIn">
              <p className="font-semibold text-slate-200 mb-1">Easy Setup in 3 Steps:</p>
              <ol className="list-decimal list-inside space-y-1 text-slate-400">
                <li>Log in to your <strong>Deriv.com</strong> account.</li>
                <li>Go to <strong>Account Settings</strong> &gt; <strong>API Token</strong>.</li>
                <li>Select scopes (at least <strong>Read</strong> is required to view balance).</li>
                <li>Generate and copy the token sequence.</li>
              </ol>
              <div className="p-2 bg-slate-950 rounded text-[10px] text-amber-400 flex items-start gap-1.5 mt-2">
                <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
                <span>Sandbox Mode is fully active. If you don&apos;t have a token, enter standard sandbox tokens (e.g. <strong>demo_key</strong>) to generate mock balances!</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="token-input" className="block text-xs font-medium text-slate-400 mb-1.5">
                Deriv API Token
              </label>
              <input
                id="token-input"
                type="password"
                placeholder="Paste your Deriv API Token (e.g., pt_abc123...)"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full bg-slate-900 text-slate-100 text-sm border border-slate-800 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 font-mono transition"
                required
              />
            </div>

            <div>
              <label htmlFor="nickname-input" className="block text-xs font-medium text-slate-400 mb-1.5">
                Account Nickname (Optional)
              </label>
              <input
                id="nickname-input"
                type="text"
                placeholder="e.g., Target Account 1"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full bg-slate-900 text-slate-100 text-sm border border-slate-800 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={isLinking || !token.trim()}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg py-2.5 text-sm transition-colors cursor-pointer disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed"
            >
              {isLinking ? (
                <>
                  <Activity className="w-4 h-4 animate-spin" />
                  <span>Verifying Account...</span>
                </>
              ) : (
                <>
                  <Link2 className="w-4 h-4" />
                  <span>Authorize & Link Balance</span>
                </>
              )}
            </button>
          </form>

          {feedback && (
            <div
              className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                feedback.type === "success"
                  ? "bg-emerald-900/30 text-emerald-400 border border-emerald-500/20"
                  : "bg-red-900/30 text-red-400 border border-red-500/20"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
