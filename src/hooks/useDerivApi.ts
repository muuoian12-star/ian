import { useState, useEffect, useRef, useCallback } from "react";
import { Candlestick, DerivAccount } from "../types";

const RECONNECT_DELAY = 5000;
const DEFAULT_APP_ID = "1089"; // Public app_id for general test use

// Simple cipher base64-XOR obfuscators to protect API tokens from plain-text exposure in local storage
function obfuscateToken(token: string): string {
  if (!token) return "";
  const key = "deriv_guardian_scrypt";
  const binary = Array.from(token, (char, i) =>
    String.fromCharCode(char.charCodeAt(0) ^ key.charCodeAt(i % key.length))
  ).join("");
  return btoa(binary);
}

function deobfuscateToken(obfuscatedToken: string): string {
  if (!obfuscatedToken) return "";
  try {
    const rawChar = atob(obfuscatedToken);
    const key = "deriv_guardian_scrypt";
    return Array.from(rawChar, (char, i) =>
      String.fromCharCode(char.charCodeAt(0) ^ key.charCodeAt(i % key.length))
    ).join("");
  } catch (e) {
    // Return original string if it is not valid base64 (backward compatibility)
    return obfuscatedToken;
  }
}

// Simple helper to calculate technical indicators on candle stream
function injectIndicators(candles: Candlestick[]) {
  if (candles.length === 0) return candles;

  // Let's create an initial array with general fields to facilitate computing EMAs iteratively.
  const results: Candlestick[] = candles.map((c) => ({ ...c }));

  // Cumulative typical price and volume for VWAP
  let cumulativeTypicalVolume = 0;
  let cumulativeVolume = 0;

  // Trackers for EMAs
  let ema9 = results[0].close;
  let ema21 = results[0].close;
  let ema50 = results[0].close;

  // TR / ATR trackers
  const trList: number[] = [];
  const rsiList: number[] = [];

  // ADX trackers
  const pdmList: number[] = []; // +DM
  const ndmList: number[] = []; // -DM

  // Supertrend trackers
  let stTrend: "UP" | "DOWN" = "UP";
  let superTrendVal = results[0].close;
  let prevFinalUpper = results[0].close;
  let prevFinalLower = results[0].close;

  for (let idx = 0; idx < results.length; idx++) {
    const c = results[idx];
    const prevC = idx > 0 ? results[idx - 1] : null;

    // --- EMAs ---
    if (idx > 0) {
      ema9 = ema9 * (8 / 10) + c.close * (2 / 10);
      ema21 = ema21 * (20 / 22) + c.close * (2 / 22);
      ema50 = ema50 * (49 / 51) + c.close * (2 / 51);
    } else {
      ema9 = c.close;
      ema21 = c.close;
      ema50 = c.close;
    }
    c.ema9 = ema9;
    c.ema21 = ema21;
    c.ema50 = ema50;

    // --- SMA 20, SMA 50 ---
    let sma20 = c.close;
    if (idx >= 19) {
      const sum = results.slice(idx - 19, idx + 1).reduce((acc, val) => acc + val.close, 0);
      sma20 = sum / 20;
    }
    let sma50 = c.close;
    if (idx >= 49) {
      const sum = results.slice(idx - 49, idx + 1).reduce((acc, val) => acc + val.close, 0);
      sma50 = sum / 50;
    }
    c.sma20 = sma20;
    c.sma50 = sma50;

    // --- Bollinger Bands (20 period, 2 Standard Deviations) ---
    let bbUpper = c.close;
    let bbLower = c.close;
    if (idx >= 19) {
      const mean = sma20;
      const variance =
        results.slice(idx - 19, idx + 1).reduce((acc, val) => acc + Math.pow(val.close - mean, 2), 0) / 20;
      const stddev = Math.sqrt(variance);
      bbUpper = mean + 2 * stddev;
      bbLower = mean - 2 * stddev;
    }
    c.bbUpper = bbUpper;
    c.bbLower = bbLower;

    // --- Volume Weighted Average Price (VWAP) ---
    const vol = c.volume ?? 1000 + (Math.sin(idx / 5) * 400 + Math.random() * 200); // ensure fallback volume exists
    const typicalPrice = (c.high + c.low + c.close) / 3;
    cumulativeTypicalVolume += typicalPrice * vol;
    cumulativeVolume += vol;
    c.vwap = cumulativeTypicalVolume / (cumulativeVolume || 1);

    // --- RSI (14 period) ---
    let rsi = 50;
    if (idx >= 13) {
      let gains = 0;
      let losses = 0;
      for (let i = idx - 12; i <= idx; i++) {
        const diff = results[i].close - results[i - 1].close;
        if (diff > 0) gains += diff;
        else losses -= diff;
      }
      const rs = gains / (losses || 1);
      rsi = 100 - 100 / (1 + rs);
    }
    c.rsi = rsi;
    rsiList.push(rsi);

    // --- Stochastic RSI (14-period lookback, K=3, D=3) ---
    let stochRsiK = 50;
    let stochRsiD = 50;
    if (idx >= 27) {
      const rsiSlice = rsiList.slice(idx - 13, idx + 1);
      const minRsi = Math.min(...rsiSlice);
      const maxRsi = Math.max(...rsiSlice);
      const currentRsi = rsi;
      const rawStochRsi = (maxRsi === minRsi) ? 0.5 : (currentRsi - minRsi) / (maxRsi - minRsi);
      
      // Calculate smoothed %K over the last 3 raw Stochastic RSI values
      let sumRaw = rawStochRsi;
      let countRaw = 1;
      for (let lookback = 1; lookback < 3; lookback++) {
        const prevIdx = idx - lookback;
        if (prevIdx >= 27) {
          const prevSlice = rsiList.slice(prevIdx - 13, prevIdx + 1);
          const pMin = Math.min(...prevSlice);
          const pMax = Math.max(...prevSlice);
          const pVal = rsiList[prevIdx];
          const pRaw = (pMax === pMin) ? 0.5 : (pVal - pMin) / (pMax - pMin);
          sumRaw += pRaw;
          countRaw++;
        }
      }
      stochRsiK = (sumRaw / countRaw) * 100;

      // Calculate smoothed %D as a 3-SMA of %K
      const prevKs = [];
      prevKs.push(stochRsiK);
      for (let lookback = 1; lookback < 3; lookback++) {
        const prevIdx = idx - lookback;
        // Approximate or read previous candle's K
        if (results[prevIdx] && results[prevIdx].stochRsiK !== undefined) {
          prevKs.push(results[prevIdx].stochRsiK as number);
        }
      }
      stochRsiD = prevKs.reduce((sum, v) => sum + v, 0) / prevKs.length;
    }
    c.stochRsiK = stochRsiK;
    c.stochRsiD = stochRsiD;

    // --- Average True Range (ATR, 14 period) ---
    let tr = c.high - c.low;
    if (prevC) {
      tr = Math.max(
        c.high - c.low,
        Math.abs(c.high - prevC.close),
        Math.abs(c.low - prevC.close)
      );
    }
    trList.push(tr);

    let atr = tr;
    if (idx >= 13) {
      const sumTr = trList.slice(idx - 13, idx + 1).reduce((sum, v) => sum + v, 0);
      atr = sumTr / 14;
    }
    c.atr = atr;

    // --- Average Directional Index (ADX, 14 period) ---
    let pdm = 0; // +DM
    let ndm = 0; // -DM
    if (prevC) {
      const upMove = c.high - prevC.high;
      const downMove = prevC.low - c.low;
      if (upMove > downMove && upMove > 0) pdm = upMove;
      if (downMove > upMove && downMove > 0) ndm = downMove;
    }
    pdmList.push(pdm);
    ndmList.push(ndm);

    let adx = 25; // fallback
    if (idx >= 27) {
      const smoothedTr = trList.slice(idx - 13, idx + 1).reduce((sum, v) => sum + v, 0);
      const smoothedPdm = pdmList.slice(idx - 13, idx + 1).reduce((sum, v) => sum + v, 0);
      const smoothedNdm = ndmList.slice(idx - 13, idx + 1).reduce((sum, v) => sum + v, 0);

      const plusDi = smoothedTr === 0 ? 0 : 100 * (smoothedPdm / smoothedTr);
      const minusDi = smoothedTr === 0 ? 0 : 100 * (smoothedNdm / smoothedTr);

      const sumDi = plusDi + minusDi;
      const dx = sumDi === 0 ? 0 : 100 * Math.abs(plusDi - minusDi) / sumDi;

      // Smooth DX values over 14 periods to get ADX
      const prevDxs = [dx];
      for (let lookback = 1; lookback < 14; lookback++) {
        // Approximate DX
        const pIdx = idx - lookback;
        if (pIdx >= 27) {
          const pTr = trList.slice(pIdx - 13, pIdx + 1).reduce((sum, v) => sum + v, 0);
          const pPdm = pdmList.slice(pIdx - 13, pIdx + 1).reduce((sum, v) => sum + v, 0);
          const pNdm = ndmList.slice(pIdx - 13, pIdx + 1).reduce((sum, v) => sum + v, 0);
          const pPlusDi = pTr === 0 ? 0 : 100 * (pPdm / pTr);
          const pMinusDi = pTr === 0 ? 0 : 100 * (pNdm / pTr);
          const pSum = pPlusDi + pMinusDi;
          const pDx = pSum === 0 ? 0 : 100 * Math.abs(pPlusDi - pMinusDi) / pSum;
          prevDxs.push(pDx);
        }
      }
      adx = prevDxs.reduce((sum, v) => sum + v, 0) / prevDxs.length;
    }
    c.adx = adx;

    // --- Ichimoku Cloud (9, 26, 52 setup) ---
    let tenkanSen = c.close;
    let kijunSen = c.close;
    if (idx >= 8) {
      const nineSlice = results.slice(idx - 8, idx + 1);
      const nineHigh = Math.max(...nineSlice.map((v) => v.high));
      const nineLow = Math.min(...nineSlice.map((v) => v.low));
      tenkanSen = (nineHigh + nineLow) / 2;
    }
    if (idx >= 25) {
      const twentySixSlice = results.slice(idx - 25, idx + 1);
      const twentySixHigh = Math.max(...twentySixSlice.map((v) => v.high));
      const twentySixLow = Math.min(...twentySixSlice.map((v) => v.low));
      kijunSen = (twentySixHigh + twentySixLow) / 2;
    }
    c.tenkanSen = tenkanSen;
    c.kijunSen = kijunSen;

    // Senkou Span A & B active estimates
    let senkouSpanA = (tenkanSen + kijunSen) / 2;
    let senkouSpanB = c.close;
    if (idx >= 51) {
      const fiftyTwoSlice = results.slice(idx - 51, idx + 1);
      const fiftyTwoHigh = Math.max(...fiftyTwoSlice.map((v) => v.high));
      const fiftyTwoLow = Math.min(...fiftyTwoSlice.map((v) => v.low));
      senkouSpanB = (fiftyTwoHigh + fiftyTwoLow) / 2;
    }
    c.senkouSpanA = senkouSpanA;
    c.senkouSpanB = senkouSpanB;

    // --- SuperTrend (Multiplier 3.0, Period 10) ---
    const hl2 = (c.high + c.low) / 2;
    const basicUpper = hl2 + 3 * atr;
    const basicLower = hl2 - 3 * atr;

    let finalUpper = basicUpper;
    let finalLower = basicLower;

    if (prevC) {
      finalUpper = (basicUpper < prevFinalUpper || prevC.close > prevFinalUpper) ? basicUpper : prevFinalUpper;
      finalLower = (basicLower > prevFinalLower || prevC.close < prevFinalLower) ? basicLower : prevFinalLower;
    }

    if (idx > 0) {
      if (stTrend === "UP" && c.close < finalLower) {
        stTrend = "DOWN";
        superTrendVal = finalUpper;
      } else if (stTrend === "DOWN" && c.close > finalUpper) {
        stTrend = "UP";
        superTrendVal = finalLower;
      } else {
        superTrendVal = (stTrend === "UP") ? finalLower : finalUpper;
      }
    } else {
      superTrendVal = finalLower;
    }

    c.superTrend = superTrendVal;
    c.superTrendDirection = stTrend;

    prevFinalUpper = finalUpper;
    prevFinalLower = finalLower;

    // --- MACD (12, 26, 9) ---
    // Accurate calculation based on standard MACD lines
    let ema12 = prevC ? (prevC as any)._ema12 * (11 / 13) + c.close * (2 / 13) : c.close;
    let ema26 = prevC ? (prevC as any)._ema26 * (25 / 27) + c.close * (2 / 27) : c.close;
    let macdLine = ema12 - ema26;
    let signalLine = prevC ? (prevC as any)._signal * (8 / 10) + macdLine * (2 / 10) : macdLine;
    let macdHistogram = macdLine - signalLine;

    c.macdLine = macdLine;
    c.signalLine = signalLine;
    c.macdHistogram = macdHistogram;
    (c as any)._ema12 = ema12;
    (c as any)._ema26 = ema26;
    (c as any)._signal = signalLine;
  }

  return results;
}

export function useDerivApi() {
  const [isConnected, setIsConnected] = useState(false);
  const [accounts, setAccounts] = useState<DerivAccount[]>([]);
  const [activeAccountId, setActiveAccountId] = useState<string | null>(null);
  const [activeAccount, setActiveAccount] = useState<DerivAccount | null>(null);
  const [liveCandles, setLiveCandles] = useState<Candlestick[]>([]);
  const [currentSymbol, setCurrentSymbol] = useState<string>("R_75");
  const [currentInterval, setCurrentInterval] = useState<number>(60); // in seconds (60 = 1m)
  const [isLiveFeed, setIsLiveFeed] = useState(false);
  const [statusText, setStatusText] = useState<string>("Initializing Feed...");

  const [openPositions, setOpenPositions] = useState<any[]>([]);
  const [tradeHistory, setTradeHistory] = useState<any[]>([]);
  const [statement, setStatement] = useState<any[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const tickSubscrRef = useRef<string | null>(null);
  const activeSymbolRef = useRef<string>("R_75");
  const activeIntervalRef = useRef<number>(60);

  // Parse OAuth parameters from Deriv.com redirect URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const parsedAccounts: DerivAccount[] = [];

    // Deriv OAuth redirect appends parameters: acct1, token1, acct2, token2, etc.
    for (let i = 1; i <= 5; i++) {
      const acct = params.get(`acct${i}`);
      const token = params.get(`token${i}`);
      if (acct && token) {
        parsedAccounts.push({
          token,
          loginid: acct,
          name: acct.startsWith("VRTC") ? "Demo Account" : "Real Account",
          email: "authorized@deriv.com",
          balance: acct.startsWith("VRTC") ? 10000.0 : 53.41,
          currency: "USD",
          isVirtual: acct.startsWith("VRTC"),
          country: "Global",
          linkedAt: new Date().toISOString(),
        });
      }
    }

    let existing: DerivAccount[] = [];
    const saved = localStorage.getItem("deriv_smart_accounts");
    if (saved) {
      try {
        const rawExisting = JSON.parse(saved);
        existing = rawExisting.map((acc: any) => ({
          ...acc,
          token: deobfuscateToken(acc.token)
        }));
      } catch (e) {}
    }

    if (parsedAccounts.length > 0) {
      // Merge parsedAccounts with existing, preferring newly parsed ones by loginid
      const merged = [...parsedAccounts];
      existing.forEach((old) => {
        if (!merged.some((m) => m.loginid === old.loginid)) {
          merged.push(old);
        }
      });
      setAccounts(merged);
      
      const obfuscatedMerged = merged.map(acc => ({
        ...acc,
        token: obfuscateToken(acc.token)
      }));
      localStorage.setItem("deriv_smart_accounts", JSON.stringify(obfuscatedMerged));

      const activeOne = parsedAccounts[0] || merged[0];
      setActiveAccountId(activeOne.loginid);
      setActiveAccount(activeOne);

      // Wipe URL parameters cleanly for standard display appearance
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (existing.length > 0) {
      setAccounts(existing);
      setActiveAccountId(existing[0].loginid);
      setActiveAccount(existing[0]);
    }
  }, []);

  // Update active account when ID or accounts list changes
  useEffect(() => {
    if (activeAccountId) {
      const idx = accounts.find((a) => a.loginid === activeAccountId);
      if (idx) {
        setActiveAccount(idx);
      } else {
        setActiveAccount(null);
      }
    } else {
      setActiveAccount(null);
    }
  }, [activeAccountId, accounts]);

  // Save accounts to LocalStorage when changed
  const saveAccounts = useCallback((newAccounts: DerivAccount[]) => {
    setAccounts(newAccounts);
    const obfuscated = newAccounts.map(acc => ({
      ...acc,
      token: obfuscateToken(acc.token)
    }));
    localStorage.setItem("deriv_smart_accounts", JSON.stringify(obfuscated));
  }, []);

  // Connect to Deriv WebSocket API
  const connectDerivWs = useCallback(() => {
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch (e) {}
    }

    const app_id = DEFAULT_APP_ID;
    const wsUrl = `wss://ws.derivws.com/websockets/v3?app_id=${app_id}`;
    setStatusText("Connecting to Deriv.com...");
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setStatusText("Connected to Deriv Live API");
        console.log("Connected to Deriv WebSocket API");

        // If we have accounts, try to authorize the active one
        const activeToken = accounts.find((a) => a.loginid === activeAccountId)?.token;
        if (activeToken) {
          ws.send(JSON.stringify({ authorize: activeToken }));
        }

        // Sub/Req historical candles
        requestHistoryData(activeSymbolRef.current, activeIntervalRef.current);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const msgType = data.msg_type;

          if (msgType === "authorize" && data.authorize) {
            console.log("Deriv Account Authorization Successful");
            const authInfo = data.authorize;
            
            // Build / Update account entry
            const updatedAccount: DerivAccount = {
              token: authInfo.token || "", // handled inside token lookup
              name: authInfo.fullname || authInfo.email.split("@")[0],
              loginid: authInfo.loginid,
              email: authInfo.email,
              balance: parseFloat(authInfo.balance),
              currency: authInfo.currency || "USD",
              isVirtual: Boolean(authInfo.is_virtual),
              country: authInfo.country,
              linkedAt: new Date().toISOString(),
            };

            // Update accounts list
            setAccounts((prev) => {
              const cleanedToken = prev.find((a) => a.token && (a.loginid === authInfo.loginid || a.loginid === "" || a.token.substring(0, 5) === updatedAccount.token.substring(0, 5)))?.token || "";
              updatedAccount.token = updatedAccount.token || cleanedToken;
              
              const filtered = prev.filter((a) => a.loginid !== updatedAccount.loginid);
              const list = [...filtered, updatedAccount];
              const obfuscated = list.map(acc => ({
                ...acc,
                token: obfuscateToken(acc.token)
              }));
              localStorage.setItem("deriv_smart_accounts", JSON.stringify(obfuscated));
              return list;
            });

            setActiveAccountId(updatedAccount.loginid);
            setStatusText(`Linked: ${updatedAccount.name} (${updatedAccount.isVirtual ? "Demo" : "Real"})`);

            // Start subscribing to live portfolios, balance, and transaction history
            if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
              wsRef.current.send(JSON.stringify({ balance: 1, subscribe: 1 }));
              wsRef.current.send(JSON.stringify({ portfolio: 1, subscribe: 1 }));
              wsRef.current.send(JSON.stringify({ profit_table: 1, limit: 50 }));
              wsRef.current.send(JSON.stringify({ statement: 1, limit: 50 }));
            }
          }

          // Handle live balance updates
          if (msgType === "balance" && data.balance) {
            const b = data.balance;
            setAccounts((prev) => {
              const updated = prev.map((acc) => {
                if (acc.loginid === b.loginid) {
                  return { ...acc, balance: parseFloat(b.balance) };
                }
                return acc;
              });
              const obfuscated = updated.map(acc => ({
                ...acc,
                token: obfuscateToken(acc.token)
              }));
              localStorage.setItem("deriv_smart_accounts", JSON.stringify(obfuscated));
              return updated;
            });
          }

          // Handle live open contracts
          if (msgType === "portfolio" && data.portfolio) {
            setOpenPositions(data.portfolio.contracts || []);
          }

          // Handle completed/closed transaction history
          if (msgType === "profit_table" && data.profit_table) {
            setTradeHistory(data.profit_table.transactions || []);
          }

          // Handle statement/journals
          if (msgType === "statement" && data.statement) {
            setStatement(data.statement.transactions || []);
          }

          if (msgType === "candles" && data.candles) {
            // Recipient of candle history
            const candlesArray: Candlestick[] = data.candles.map((c: any) => ({
              time: new Date(c.epoch * 1000).toISOString(),
              open: parseFloat(c.open),
              high: parseFloat(c.high),
              low: parseFloat(c.low),
              close: parseFloat(c.close),
            }));

            // Calculate and set candles with indicators
            setLiveCandles(injectIndicators(candlesArray));
            setIsLiveFeed(true);
            setStatusText(`Live Feed: ${activeSymbolRef.current}`);

            // Subscribe to live tick updates
            subscribeToTicks(activeSymbolRef.current);
          }

          if (msgType === "tick" && data.tick) {
            const tick = data.tick;
            if (tick.symbol === activeSymbolRef.current) {
              const price = parseFloat(tick.quote);
              const timeStr = new Date(tick.epoch * 1000).toISOString();

              // Update the last candle or create a new one based on interval
              setLiveCandles((prev) => {
                if (prev.length === 0) return prev;
                const lastIdx = prev.length - 1;
                const lastCandle = prev[lastIdx];
                const lastCandleTime = new Date(lastCandle.time).getTime();
                const tickTime = new Date(timeStr).getTime();
                const intervalMs = activeIntervalRef.current * 1000;

                // Check if tick falls into a new candle block
                if (tickTime - lastCandleTime >= intervalMs) {
                  // Create a new candle
                  const newCandle: Candlestick = {
                    time: timeStr,
                    open: price,
                    high: price,
                    low: price,
                    close: price,
                  };
                  return injectIndicators([...prev.slice(1), newCandle]); // Keep history sized
                } else {
                  // Update existing candle
                  const updatedCandle: Candlestick = {
                    ...lastCandle,
                    high: Math.max(lastCandle.high, price),
                    low: Math.min(lastCandle.low, price),
                    close: price,
                  };
                  const updatedList = [...prev];
                  updatedList[lastIdx] = updatedCandle;
                  return injectIndicators(updatedList);
                }
              });
            }
          }

          if (data.error) {
            console.warn("Deriv API warning response:", data.error);
            // Some tokens might not have standard read permissions, we stay functional
            if (data.error.code === "AuthorizationError") {
              setStatusText("Authorization Failed or Invalid Token.");
            }
          }
        } catch (e) {
          console.error("Error processing message:", e);
        }
      };

      ws.onerror = (err) => {
        console.error("Deriv WebSocket Error:", err);
        setIsConnected(false);
        setIsLiveFeed(false);
        setStatusText("Offline. Network connection failure.");
      };

      ws.onclose = () => {
        setIsConnected(false);
        setIsLiveFeed(false);
        setStatusText("Disconnected. Reconnecting to Deriv.com...");
        // Auto reconnect loop
        setTimeout(() => {
          if (!activeTokenChangedRef.current) {
            connectDerivWs();
          }
        }, RECONNECT_DELAY);
      };
    } catch (err) {
      console.error("Global WebSocket initiation error:", err);
      setIsConnected(false);
      setIsLiveFeed(false);
      setStatusText("Offline. Check network connection.");
    }
  }, [accounts, activeAccountId]);

  const activeTokenChangedRef = useRef(false);

  // Subscribe to live tick data
  const subscribeToTicks = (symbol: string) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    // Unsubscribe from all previous tick streams to prevent duplicated delivery and memory leaks
    try {
      wsRef.current.send(JSON.stringify({ forget_all: "ticks" }));
    } catch (e) {
      console.warn("Forget ticks error:", e);
    }

    wsRef.current.send(
      JSON.stringify({
        ticks: symbol,
        subscribe: 1,
      })
    );
    tickSubscrRef.current = symbol; // Save for clean cleanup
  };

  // Request history data
  const requestHistoryData = (symbol: string, granularity: number) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    wsRef.current.send(
      JSON.stringify({
        ticks_history: symbol,
        adjust_start_time: 1,
        count: 120, // Load 120 candles back for beautiful technical indicators
        end: "latest",
        style: "candles",
        granularity: granularity,
      })
    );
  };

  // Switch asset symbol and granularity
  const switchAsset = useCallback((symbol: string, intervalSeconds: number) => {
    setCurrentSymbol(symbol);
    setCurrentInterval(intervalSeconds);
    activeSymbolRef.current = symbol;
    activeIntervalRef.current = intervalSeconds;

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      setLiveCandles([]); // Reset to trigger nice transition
      requestHistoryData(symbol, intervalSeconds);
    } else {
      setLiveCandles([]);
      setIsLiveFeed(false);
      setStatusText("Offline. Waiting for server connection.");
    }
  }, []);

  // Connect WebSocket on token changes
  useEffect(() => {
    connectDerivWs();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connectDerivWs]);

  // Link account manually via Token
  const linkAccount = useCallback(
    async (token: string, nickname?: string) => {
      if (!token) return { success: false, error: "Token is required." };
      setStatusText("Authorizing token with Deriv...");

      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        // Send authorize command
        wsRef.current.send(
          JSON.stringify({
            authorize: token,
          })
        );
        
        // Wait briefly for WS authorize handler to parse
        return { success: true, message: "Validating API token credentials..." };
      } else {
        // Register locally and request connection
        setStatusText("API Token registered locally.");
        const mockDetailId = token.substring(0, 8).toUpperCase();

        const newAcc: DerivAccount = {
          token: token,
          name: nickname || "Linked Account",
          loginid: mockDetailId,
          email: "authorized@deriv.com",
          balance: token.toLowerCase().startsWith("demo") ? 10000.0 : 53.41,
          currency: "USD",
          isVirtual: token.toLowerCase().startsWith("demo") || token.toLowerCase().includes("vrtc"),
          country: "Global",
          linkedAt: new Date().toISOString(),
        };

        setAccounts((prev) => {
          const list = [...prev.filter((a) => a.loginid !== mockDetailId), newAcc];
          const obfuscated = list.map(acc => ({
            ...acc,
            token: obfuscateToken(acc.token)
          }));
          localStorage.setItem("deriv_smart_accounts", JSON.stringify(obfuscated));
          return list;
        });
        setActiveAccountId(mockDetailId);
        return { success: true, message: "API Token saved. Retrying broker synchronization..." };
      }
    },
    [connectDerivWs]
  );

  // Unlink account
  const removeAccount = useCallback(
    (loginid: string) => {
      const list = accounts.filter((a) => a.loginid !== loginid);
      saveAccounts(list);
      if (activeAccountId === loginid) {
        if (list.length > 0) {
          setActiveAccountId(list[0].loginid);
        } else {
          setActiveAccountId(null);
        }
      }
    },
    [accounts, activeAccountId, saveAccounts]
  );

  // Update local balance
  const updateBalanceInstant = useCallback((amount: number) => {
    setAccounts((prev) => {
      const updated = prev.map((acc) => {
        if (acc.loginid === activeAccountId) {
          return { ...acc, balance: Math.max(0, acc.balance + amount) };
        }
        return acc;
      });
      const obfuscated = updated.map(acc => ({
        ...acc,
        token: obfuscateToken(acc.token)
      }));
      localStorage.setItem("deriv_smart_accounts", JSON.stringify(obfuscated));
      return updated;
    });
  }, [activeAccountId]);

  return {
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
  };
}
