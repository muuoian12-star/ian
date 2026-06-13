import { useState, useEffect, useCallback } from "react";
import { 
  doc, 
  setDoc, 
  getDoc, 
  getDocFromServer,
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  limit,
  deleteDoc
} from "firebase/firestore";
import { onAuthStateChanged, User, signOut } from "firebase/auth";
import { db, auth, OperationType, handleFirestoreError, signInWithGoogle } from "../firebase";
import { JournalEntry, DerivAccount } from "../types";

export interface FirebaseRiskSettings {
  id: string;
  userId: string;
  maxRiskPerTrade: number;
  dailyLossLimit: number;
  maxConsecutiveLosses: number;
  consecutiveLossesToday: number;
  dailyLossToday: number;
  emergencyStopActive: boolean;
  healthScore: number;
  drawdownPercentage: number;
  lastUpdated: string;
}

export interface FirebaseAiMemory {
  id: string;
  userId: string;
  favoriteMarkets: string;
  bestTradingHours: string;
  winRate: number;
  consecutiveLosses: number;
  consecutiveWins: number;
  riskTolerance: string;
  strengths: string;
  weaknesses: string;
  lastUpdated: string;
}

export interface FirebaseNotificationSetting {
  id: string;
  userId: string;
  telegramEnabled: boolean;
  telegramChatId: string;
  emailEnabled: boolean;
  emailAddress: string;
  pushEnabled: boolean;
  lastAlertedAt: string;
}

export function useFirebaseSync() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);

  // Synced States (Sync live with Firestore or local default)
  const [riskSettings, setRiskSettings] = useState<FirebaseRiskSettings>({
    id: "current",
    userId: "",
    maxRiskPerTrade: 25,
    dailyLossLimit: 150,
    maxConsecutiveLosses: 3,
    consecutiveLossesToday: 0,
    dailyLossToday: 0,
    emergencyStopActive: false,
    healthScore: 100,
    drawdownPercentage: 0,
    lastUpdated: new Date().toISOString()
  });

  const [aiMemory, setAiMemory] = useState<FirebaseAiMemory>({
    id: "current",
    userId: "",
    favoriteMarkets: "Volatility Constant Indices",
    bestTradingHours: "24/7 Decentralized Liquidity",
    winRate: 65,
    consecutiveLosses: 0,
    consecutiveWins: 2,
    riskTolerance: "Conservative Protection",
    strengths: "EMA 9/21 cross convergence setup discipline; emotional patience.",
    weaknesses: "Impulsive revenge contract opening after losses; oversized stake exposure.",
    lastUpdated: new Date().toISOString()
  });

  const [notificationSetting, setNotificationSetting] = useState<FirebaseNotificationSetting>({
    id: "current",
    userId: "",
    telegramEnabled: false,
    telegramChatId: "",
    emailEnabled: false,
    emailAddress: "",
    pushEnabled: false,
    lastAlertedAt: ""
  });

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);

  // Test target connectivity as mandated by the Firebase Integration Skill
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, "test", "connection"));
        setIsConnected(true);
        console.log("Firebase Connection Verified Successfully!");
      } catch (error) {
        if (error instanceof Error && error.message.includes("offline")) {
          console.error("Please check your Firebase configuration or network.");
        }
        setIsConnected(false);
      }
    }
    testConnection();
  }, []);

  // Monitor auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Master Snapshot Listener on active authenticated user data
  useEffect(() => {
    if (!user) {
      // Load fallback local journal entries from LocalStorage if user not signed in
      const savedJournal = localStorage.getItem("deriv_analyzer_journal");
      if (savedJournal) {
        try {
          setJournalEntries(JSON.parse(savedJournal));
        } catch (e) {
          console.error("Failed to parse local journal entries", e);
        }
      } else {
        // Pre-loaded original demo records as dynamic defaults
        setJournalEntries([
          {
            id: "JRN-829103",
            timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
            symbol: "Volatility 75 Index",
            action: "BUY",
            stake: 50,
            outcome: "LOST",
            profitPercent: -100,
            emotionalState: "REVENGE_TRADING",
            reasoning: "I tried to recover $20 lost in previous asset. Oversized lot size, market went straight down and blew position immediately.",
          },
          {
            id: "JRN-102931",
            timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
            symbol: "Volatility 10 Index",
            action: "SELL",
            stake: 10,
            outcome: "WON",
            profitPercent: 95,
            emotionalState: "CALM",
            reasoning: "Calm setup conforming with EMA moving average stacks. Position closed in secure green profit range.",
          },
          {
            id: "JRN-392019",
            timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
            symbol: "Boom 1000 Index",
            action: "SELL",
            stake: 100,
            outcome: "LOST",
            profitPercent: -100,
            emotionalState: "GREEDY",
            reasoning: "Tried to catch a sell contract on Boom which was trending downwards. A massive unexpected upward spike occurred and wiped out the entire trade stake within seconds.",
          }
        ]);
      }

      // Load guardian settings from LocalStorage
      const savedRisk = localStorage.getItem("deriv_analyzer_risk");
      if (savedRisk) {
        try {
          setRiskSettings(JSON.parse(savedRisk));
        } catch (e) {}
      } else {
        setRiskSettings({
          id: "current",
          userId: "",
          maxRiskPerTrade: 25,
          dailyLossLimit: 150,
          maxConsecutiveLosses: 3,
          consecutiveLossesToday: 0,
          dailyLossToday: 0,
          emergencyStopActive: false,
          healthScore: 100,
          drawdownPercentage: 0,
          lastUpdated: new Date().toISOString()
        });
      }

      const savedMemory = localStorage.getItem("deriv_analyzer_memory");
      if (savedMemory) {
        try {
          setAiMemory(JSON.parse(savedMemory));
        } catch (e) {}
      } else {
        setAiMemory({
          id: "current",
          userId: "",
          favoriteMarkets: "Volatility Constant Indices",
          bestTradingHours: "24/7 Decentralized Liquidity",
          winRate: 65,
          consecutiveLosses: 0,
          consecutiveWins: 2,
          riskTolerance: "Conservative Protection",
          strengths: "EMA 9/21 cross convergence setup discipline; emotional patience.",
          weaknesses: "Impulsive revenge contract opening after losses; oversized stake exposure.",
          lastUpdated: new Date().toISOString()
        });
      }

      const savedNotifs = localStorage.getItem("deriv_analyzer_notifications");
      if (savedNotifs) {
        try {
          setNotificationSetting(JSON.parse(savedNotifs));
        } catch (e) {}
      } else {
        setNotificationSetting({
          id: "current",
          userId: "",
          telegramEnabled: false,
          telegramChatId: "",
          emailEnabled: false,
          emailAddress: "",
          pushEnabled: false,
          lastAlertedAt: ""
        });
      }

      return;
    }

    const userId = user.uid;

    // Listen to profile / user entity
    const profilePath = `users/${userId}`;
    const profileRef = doc(db, profilePath);
    getDoc(profileRef)
      .then((snap) => {
        if (!snap.exists()) {
          // Initialize complete user registration
          setDoc(profileRef, {
            userId: userId,
            email: user.email || "",
            experienceMode: "BEGINNER",
            linkedAt: new Date().toISOString()
          }).catch((err) => handleFirestoreError(err, OperationType.WRITE, profilePath));
        }
      })
      .catch((err) => handleFirestoreError(err, OperationType.GET, profilePath));

    // Live sync continuous Risk Settings singleton
    const riskPath = `users/${userId}/riskSettings/current`;
    const unsubRisk = onSnapshot(
      doc(db, riskPath),
      (snap) => {
        if (snap.exists()) {
          setRiskSettings(snap.data() as FirebaseRiskSettings);
        } else {
          // Create initial baseline risk profiles mapped to user uid
          const baseline: FirebaseRiskSettings = {
            id: "current",
            userId,
            maxRiskPerTrade: 25,
            dailyLossLimit: 150,
            maxConsecutiveLosses: 3,
            consecutiveLossesToday: 0,
            dailyLossToday: 0,
            emergencyStopActive: false,
            healthScore: 100,
            drawdownPercentage: 0,
            lastUpdated: new Date().toISOString()
          };
          setDoc(doc(db, riskPath), baseline).catch((err) =>
            handleFirestoreError(err, OperationType.WRITE, riskPath)
          );
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, riskPath)
    );

    // Live sync AI Memory singleton
    const memoryPath = `users/${userId}/aiMemory/current`;
    const unsubMemory = onSnapshot(
      doc(db, memoryPath),
      (snap) => {
        if (snap.exists()) {
          setAiMemory(snap.data() as FirebaseAiMemory);
        } else {
          const baseline: FirebaseAiMemory = {
            id: "current",
            userId,
            favoriteMarkets: "Volatility Constant Indices",
            bestTradingHours: "24/7 Decentralized Liquidity",
            winRate: 65,
            consecutiveLosses: 0,
            consecutiveWins: 2,
            riskTolerance: "Conservative Protection",
            strengths: "EMA 9/21 cross convergence setup discipline; emotional patience.",
            weaknesses: "Impulsive revenge contract opening after losses; oversized stake exposure.",
            lastUpdated: new Date().toISOString()
          };
          setDoc(doc(db, memoryPath), baseline).catch((err) =>
            handleFirestoreError(err, OperationType.WRITE, memoryPath)
          );
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, memoryPath)
    );

    // Live sync Notification settings singleton
    const notifPath = `users/${userId}/notificationSettings/current`;
    const unsubNotif = onSnapshot(
      doc(db, notifPath),
      (snap) => {
        if (snap.exists()) {
          setNotificationSetting(snap.data() as FirebaseNotificationSetting);
        } else {
          const baseline: FirebaseNotificationSetting = {
            id: "current",
            userId,
            telegramEnabled: false,
            telegramChatId: "",
            emailEnabled: false,
            emailAddress: "",
            pushEnabled: false,
            lastAlertedAt: ""
          };
          setDoc(doc(db, notifPath), baseline).catch((err) =>
            handleFirestoreError(err, OperationType.WRITE, notifPath)
          );
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, notifPath)
    );

    // Live sync Trades / Journal entries collection
    const tradesPath = `users/${userId}/trades`;
    const q = query(collection(db, tradesPath), orderBy("timestamp", "desc"), limit(100));
    const unsubTrades = onSnapshot(
      q,
      (snap) => {
        const loaded: JournalEntry[] = [];
        snap.forEach((doc) => {
          loaded.push(doc.data() as JournalEntry);
        });
        setJournalEntries(loaded);
      },
      (err) => handleFirestoreError(err, OperationType.GET, tradesPath)
    );

    return () => {
      unsubRisk();
      unsubMemory();
      unsubNotif();
      unsubTrades();
    };
  }, [user]);

  // Handle addition of journal entries
  const addJournalEntry = useCallback(
    async (entry: JournalEntry) => {
      // Local sync first for responsive latency-free UI
      setJournalEntries((prev) => {
        const updated = [entry, ...prev];
        if (!user) {
          localStorage.setItem("deriv_analyzer_journal", JSON.stringify(updated));
        }
        return updated;
      });

      if (!user) return;

      const path = `users/${user.uid}/trades/${entry.id}`;
      try {
        await setDoc(doc(db, path), {
          ...entry,
          userId: user.uid,
          source: entry.source || "manual"
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [user]
  );

  // Save Risk Settings
  const saveRiskSettings = useCallback(
    async (updated: Partial<FirebaseRiskSettings>) => {
      setRiskSettings((prev) => {
        const merged = { ...prev, ...updated, lastUpdated: new Date().toISOString() };
        if (!user) {
          localStorage.setItem("deriv_analyzer_risk", JSON.stringify(merged));
        }
        return merged;
      });

      if (!user) return;

      const path = `users/${user.uid}/riskSettings/current`;
      try {
        await setDoc(doc(db, path), {
          ...riskSettings,
          ...updated,
          userId: user.uid,
          lastUpdated: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [user, riskSettings]
  );

  // Save AI Memory profiles
  const saveAiMemory = useCallback(
    async (updated: Partial<FirebaseAiMemory>) => {
      setAiMemory((prev) => {
        const merged = { ...prev, ...updated, lastUpdated: new Date().toISOString() };
        if (!user) {
          localStorage.setItem("deriv_analyzer_memory", JSON.stringify(merged));
        }
        return merged;
      });

      if (!user) return;

      const path = `users/${user.uid}/aiMemory/current`;
      try {
        await setDoc(doc(db, path), {
          ...aiMemory,
          ...updated,
          userId: user.uid,
          lastUpdated: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [user, aiMemory]
  );

  // Save notification endpoint configurations
  const saveNotificationSetting = useCallback(
    async (updated: Partial<FirebaseNotificationSetting>) => {
      setNotificationSetting((prev) => {
        const merged = { ...prev, ...updated };
        if (!user) {
          localStorage.setItem("deriv_analyzer_notifications", JSON.stringify(merged));
        }
        return merged;
      });

      if (!user) return;

      const path = `users/${user.uid}/notificationSettings/current`;
      try {
        await setDoc(doc(db, path), {
          ...notificationSetting,
          ...updated,
          userId: user.uid
        }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [user, notificationSetting]
  );

  // Clean log-out helper
  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      setJournalEntries([]);
    } catch (error) {
      console.error("Signout error:", error);
    }
  }, []);

  return {
    user,
    authLoading,
    isConnected,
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
  };
}
