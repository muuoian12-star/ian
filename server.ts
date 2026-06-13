import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazy-loaded Gemini AI client to prevent startup crashes if key is initially empty
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Please configure it in your Secrets/Environment.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON requests
  app.use(express.json({ limit: "5mb" }));

  // API endpoint for smart market analysis
  app.post("/api/analyze", async (req, res): Promise<any> => {
    try {
      const { symbol, interval, prices, rsi, macd, indicators, recentSentiment } = req.body;

      if (!symbol || !prices || !Array.isArray(prices) || prices.length === 0) {
        return res.status(400).json({
          error: "Missing required parameters: symbol, interval, and prices array are required.",
        });
      }

      const client = getAiClient();

      // Formulate detailed technical information for the prompt
      const currentPrice = prices[prices.length - 1];
      const prevPrice = prices.length > 1 ? prices[prices.length - 2] : currentPrice;
      const change = currentPrice - prices[0];
      const changePercent = ((change / prices[0]) * 100).toFixed(2);

      const isSynthetic = symbol.toLowerCase().includes("volatility") || 
                          symbol.toLowerCase().includes("boom") || 
                          symbol.toLowerCase().includes("crash") || 
                          symbol.toLowerCase().includes("index") ||
                          symbol.toLowerCase().includes("step") ||
                          symbol.toLowerCase().includes("jump");

      let assetHelpInfo = "";
      if (symbol.toLowerCase().includes("boom")) {
        assetHelpInfo = "This is a Boom Index. It typically moves slowly downwards but spikes violently UPWARDS at random times. Standard strategies might lose money because spikes ignore traditional stop losses. Sell entries are highly risky.";
      } else if (symbol.toLowerCase().includes("crash")) {
        assetHelpInfo = "This is a Crash Index. It typically moves slowly upwards but crashes violently DOWNWARDS at random times. Standard strategies might lose money because crashes ignore traditional stop losses. Buy entries are highly risky.";
      } else if (symbol.toLowerCase().includes("volatility")) {
        assetHelpInfo = "This is a Volatility Index. It has consistent high volatility 24/7. It trends extremely strongly for long periods, meaning counter-trend trading is highly dangerous.";
      } else if (symbol.toLowerCase().includes("step")) {
        assetHelpInfo = "This is a Step Index. It moves in fixed step sizes, making support and resistance levels extraordinarily clean, but with rapid dynamic changes.";
      } else {
        assetHelpInfo = "This is a standard financial asset or forex pair. Standard Technical analysis works well here.";
      }

      const prompt = `
        You are a highly premium, expert algorithm and master market analyzer specifically trained on Deriv's synthetic indices and international financial markets.
        Your goal is to provide a master-class, high-probability analysis of the current market asset to help a retail trader who has lost all their trades.
        
        Analyze the following market condition data:
        - Asset Symbol: ${symbol} (Asset Type characteristics: ${assetHelpInfo})
        - Current Chart Timeframe: ${interval}
        - Current Asset Price: ${currentPrice}
        - Price Change overall in this packet: ${change.toFixed(2)} (${changePercent}%)
        - Last 20 candle close sample prices: [${prices.slice(-20).join(", ")}]
        - RSI (Relative Strength Index) values: ${JSON.stringify(rsi ?? "N/A")}
        - MACD Data state: ${JSON.stringify(macd ?? "N/A")}
        - Custom Indicators applied: ${JSON.stringify(indicators ?? {})}
        
        Provide your analysis in JSON corresponding strictly to the requested schema. Ensure your key support/resistance lines, recommended stop loss, and take profit calculations are mathematical, detailed, and directly adapted to prevent the common trading traps (like trading against spikes in Boom/Crash, over-leveraging, or fighting persistent trends in Volatility 75).
        
        Please calculate and include:
        1. Multi-timeframe analysis (M1, M5, M15, H1, H4 sentiment opinions).
        2. Detected Patterns in the given price action (e.g., Double Bottom with probability).
        3. Real Smart Money Concepts (SMC) markers: locate nearby order blocks, FVGs (Fair Value Gaps), liquidity sweep levels, BOS (Break of Structure), CHOCH (Change of Character), and categorise the active zone (Premium vs Discount).
      `;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are the ultimate Deriv Market Intelligence Bot. You analyze charts with extreme algorithmic mathematical accuracy. You provide solid trade directions, strict stop-loss and take-profit targets, trigger details, confidence points, patterns, Smart Money structure, and clear explanations of the trend or dangers to prevent account blowouts.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              trendState: {
                type: Type.STRING,
                description: "The primary trend condition: 'BULLISH', 'BEARISH', or 'RANGING'.",
              },
              trendStrength: {
                type: Type.STRING,
                description: "Strength description, e.g., 'Strong Trend', 'Weak Retracement', 'Exhausted'.",
              },
              action: {
                type: Type.STRING,
                description: "Recommended trading action: 'BUY', 'SELL', or 'HOLD/WAIT'.",
              },
              entryPrice: {
                type: Type.NUMBER,
                description: "Ideal entry price level.",
              },
              takeProfit1: {
                type: Type.NUMBER,
                description: "First Take Profit target (Conservative).",
              },
              takeProfit2: {
                type: Type.NUMBER,
                description: "Second Take Profit target (Aggressive).",
              },
              stopLoss: {
                type: Type.NUMBER,
                description: "A hard, logical Stop Loss level to prevent high account drawdown.",
              },
              confidence: {
                type: Type.INTEGER,
                description: "Confidence percentage (e.g. 71) based on consensus of rsi, direction, and technical support.",
              },
              technicalSummary: {
                type: Type.STRING,
                description: "Detailed summary explaining why you suggest this, highlighting indicator levels and SMC blocks.",
              },
              derivTrapWarning: {
                type: Type.STRING,
                description: "Specific advice regarding the mechanics of this Deriv asset (e.g., Boom/Crash rules, Volatilities leverage risk) that helps the trader survive.",
              },
              supportLevels: {
                type: Type.ARRAY,
                items: { type: Type.NUMBER },
                description: "List of key support prices spotted.",
              },
              resistanceLevels: {
                type: Type.ARRAY,
                items: { type: Type.NUMBER },
                description: "List of key resistance prices spotted.",
              },
              detectedPatterns: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    detectedPattern: { type: Type.STRING, description: "Pattern name, e.g. Double Bottom, Head and Shoes, Flag, Wedges." },
                    probability: { type: Type.INTEGER, description: "Confidence/probability of this pattern (e.g. 84)." },
                    expectedMovement: { type: Type.STRING, description: "Resulting tendency: 'Bullish', 'Bearish', or 'Ranging'." }
                  },
                  required: ["detectedPattern", "probability", "expectedMovement"]
                },
                description: "Any technical chart patterns recognised in the current window."
              },
              smcAnalysis: {
                type: Type.OBJECT,
                properties: {
                  orderBlocks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        price: { type: Type.NUMBER },
                        type: { type: Type.STRING, description: "'BULLISH' or 'BEARISH'" },
                        size: { type: Type.NUMBER },
                        testState: { type: Type.STRING, description: "'UNTESTED' or 'MITIGATED'" }
                      },
                      required: ["price", "type", "size", "testState"]
                    }
                  },
                  fvgs: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        top: { type: Type.NUMBER },
                        bottom: { type: Type.NUMBER },
                        type: { type: Type.STRING, description: "'BULLISH' or 'BEARISH'" }
                      },
                      required: ["top", "bottom", "type"]
                    }
                  },
                  liquiditySweeps: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        price: { type: Type.NUMBER },
                        type: { type: Type.STRING, description: "'HIGH' or 'LOW'" },
                        time: { type: Type.STRING }
                      },
                      required: ["price", "type", "time"]
                    }
                  },
                  bos: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        price: { type: Type.NUMBER },
                        type: { type: Type.STRING, description: "'BULLISH' or 'BEARISH'" },
                        time: { type: Type.STRING }
                      },
                      required: ["price", "type", "time"]
                    }
                  },
                  choch: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        price: { type: Type.NUMBER },
                        type: { type: Type.STRING, description: "'BULLISH' or 'BEARISH'" },
                        time: { type: Type.STRING }
                      },
                      required: ["price", "type", "time"]
                    }
                  },
                  premiumDiscount: {
                    type: Type.STRING,
                    description: "Active zone evaluation: 'PREMIUM', 'DISCOUNT', or 'EQUILIBRIUM'"
                  }
                },
                required: ["orderBlocks", "fvgs", "liquiditySweeps", "bos", "choch", "premiumDiscount"],
                description: "Smart Money Concepts structures located in the given price history."
              },
              multiTimeframeAnalysis: {
                type: Type.OBJECT,
                properties: {
                  m1: { type: Type.STRING, description: "'Bullish', 'Bearish', or 'Neutral'" },
                  m5: { type: Type.STRING, description: "'Bullish', 'Bearish', or 'Neutral'" },
                  m15: { type: Type.STRING, description: "'Bullish', 'Bearish', or 'Neutral'" },
                  h1: { type: Type.STRING, description: "'Bullish', 'Bearish', or 'Neutral'" },
                  h4: { type: Type.STRING, description: "'Bullish', 'Bearish', or 'Neutral'" },
                },
                required: ["m1", "m5", "m15", "h1", "h4"],
                description: "Trend directions in multi timeframe perspective."
              }
            },
            required: [
              "trendState",
              "trendStrength",
              "action",
              "entryPrice",
              "takeProfit1",
              "takeProfit2",
              "stopLoss",
              "confidence",
              "technicalSummary",
              "derivTrapWarning",
              "supportLevels",
              "resistanceLevels",
              "detectedPatterns",
              "smcAnalysis",
              "multiTimeframeAnalysis"
            ],
          },
        },
      });

      const text = response.text;
      if (!text) {
        throw new Error("No response text returned from Gemini");
      }

      const parsedResponse = JSON.parse(text.trim());
      return res.json(parsedResponse);
    } catch (error: any) {
      console.error("Gemini Analysis Route Error:", error);
      return res.status(500).json({
        error: "Failed to perform market analysis via Gemini AI.",
        details: error?.message || String(error),
      });
    }
  });

  // API endpoint for AI Discipline Coach Review
  app.post("/api/coach-review", async (req, res): Promise<any> => {
    try {
      const { entries } = req.body;
      if (!entries || !Array.isArray(entries) || entries.length === 0) {
        return res.status(400).json({ error: "No trade entries provided for coach audit." });
      }

      const client = getAiClient();
      const prompt = `
        You are a highly premium, veteran trading floor psychology coach specializing in retail derivatives trading and synthetic indices on Deriv.com.
        Your goal is to perform a strict psychological audit on a retail trader's log records of recent trades to stop them from blowing their entire account.
        Here is their trade journal data: ${JSON.stringify(entries)}

        Observe their performance metrics:
        - List patterns you notice: are they revenge trading on losses? Becoming greedy after small wins?
        - Explain how their emotional state correlates with trade sizes, win/loss rates, and final outcomes.
        - Point out dangerous habits, especially relative to indices like Volatility 75 or Boom/Crash spikes.
        - Give them a direct, honest, and loving pep-talk to fix their psychological vulnerabilities.
        - Formulate a 3-step action ruleset that they MUST memorize to maintain disciplined trading and survival.

        Keep your feedback direct, engaging, and in highly clean structural paragraphs. Respond strictly as JSON matching this schema:
        { "critique": "Your full coaching critique string with formatting or line breaks" }
      `;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              critique: {
                type: Type.STRING,
                description: "The complete formatted review critique, using brief bullet points and paragraphs.",
              }
            },
            required: ["critique"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("No critique text returned from Gemini");
      }

      const parsed = JSON.parse(text.trim());
      return res.json(parsed);

    } catch (error: any) {
      console.error("Coach Route Error:", error);
      return res.status(500).json({
        error: "Failed to perform coach audit via Gemini AI.",
        details: error?.message || String(error),
      });
    }
  });

  // API endpoint for screenshot-based multimodal chart analysis
  app.post("/api/analyze-chart", async (req, res): Promise<any> => {
    try {
      const { image, mimeType } = req.body;
      if (!image) {
        return res.status(400).json({ error: "Missing required 'image' (base64 string) parameter." });
      }

      // Clean up base64 metadata prefix if exists
      let cleanBase64 = image;
      let cleanMimeType = mimeType || "image/png";
      if (image.startsWith("data:")) {
        const parts = image.split(";base64,");
        if (parts.length === 2) {
          cleanMimeType = parts[0].replace("data:", "").split(";")[0];
          cleanBase64 = parts[1];
        }
      }

      const client = getAiClient();
      const prompt = `
        You are a legendary trading wizard and SMC chart analyst.
        Attached is a chart screenshot. Read it with maximum visual resolution and locate:
        1. Trend direction: "BULLISH", "BEARISH", or "RANGING" (Trend status description)
        2. Market structure indicators: Locate BOS, CHOCH, FVGs, Support levels, and Resistance levels in the image.
        3. Formulate high-probability trade guidelines based on these structures: ideal Entry price, Take Profit (TP), and Stop Loss (SL).

        Please return strictly structured JSON corresponding directly to this schema:
        {
          "trend": "Bullish / Bearish / Ranging",
          "structureText": "Summary description of the chart structures seen",
          "bos": "Located BOS levels or state",
          "choch": "Located CHOCH levels or state",
          "fvg": "Located FVGs spotted in the intervals",
          "support": "Key support zone or lines",
          "resistance": "Key resistance zone or lines",
          "entry": "Suggested entry triggers",
          "tp": "Take profit zones",
          "sl": "Stop loss zones"
        }
      `;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: cleanMimeType,
            },
          },
          { text: prompt },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              trend: { type: Type.STRING },
              structureText: { type: Type.STRING },
              bos: { type: Type.STRING },
              choch: { type: Type.STRING },
              fvg: { type: Type.STRING },
              support: { type: Type.STRING },
              resistance: { type: Type.STRING },
              entry: { type: Type.STRING },
              tp: { type: Type.STRING },
              sl: { type: Type.STRING },
            },
            required: ["trend", "structureText", "bos", "choch", "fvg", "support", "resistance", "entry", "tp", "sl"],
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("No response returned from Gemini chart analysis.");
      }

      const parsed = JSON.parse(text.trim());
      return res.json(parsed);

    } catch (error: any) {
      console.error("Chart Analyzer Route Error:", error);
      return res.status(500).json({
        error: "Failed to analyze chart image via Gemini AI.",
        details: error?.message || String(error),
      });
    }
  });

  // API endpoint for continuous conversational coach assistant
  app.post("/api/coach-chat", async (req, res): Promise<any> => {
    try {
      const { messages, traderProfile } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Missing required 'messages' array context." });
      }

      const client = getAiClient();

      // Formulate comprehensive system instructions with active trader stats
      const systemInstructions = `
        You are a highly premium, wise private trading psychologist and tactical risk coach named 'Coach Kenneth'. 
        The student is a retail trader executing contracts on Deriv Synthetic Indices. Your duty is to act as their mentor, therapist, and clinical coach.
        
        Trader Account Snapshot Profile:
        ${traderProfile ? JSON.stringify(traderProfile) : "No live profile linked yet."}

        Guidelines:
        - When they ask questions about their history/losses, analyze their statistics, account metrics, and emotional journal entries carefully.
        - Point out psychological patterns like greed, revenge trading, FOMO, over-staking, and neglecting stop losses.
        - Give clear, non-jargon, supportive but firm directives. Point out exact weaknesses.
        - Suggest tactical changes. Be conversational, highly engaging, and keep it formatting-friendly with clean bullet points.
        - Avoid unprompted credit lines.
      `;

      // Build Gemini Chat messages sequence
      const formattedContents = messages.map((m: any) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }]
      }));

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction: systemInstructions,
        }
      });

      const reply = response.text || "I apologize, but I am processing other trade data at the moment. Repeat that please, student.";
      return res.json({ response: reply });

    } catch (error: any) {
      console.error("Coach Chat Route Error:", error);
      return res.status(500).json({
        error: "Failed to dispatch message to AI Coach.",
        details: error?.message || String(error),
      });
    }
  });

  // Serve static UI assets and handle dev/prod mode routing
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode (using Vite middleware)...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode (serving static bundle)...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Deriv Smart Analyzer dev server running on port ${PORT}`);
  });
}

startServer();
