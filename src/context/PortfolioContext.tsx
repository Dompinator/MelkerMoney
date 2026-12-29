import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { fanAudio } from '../lib/fanAudio';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { UserPortfolio } from '../types';

interface PortfolioContextValue {
  portfolio: UserPortfolio | null;
  portfolioLoading: boolean;
  liveBalanceUsd: number;
  liveMelkerCoins: number;
  isMining: boolean;
  fanDb: number;
  explodingFlash: boolean;
  hasExploded: boolean;
  startMining: () => void;
  stopMining: () => Promise<void>;
  toggleMining: () => Promise<void>;
  rebootFromExplosion: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const [portfolio, setPortfolio] = useState<UserPortfolio | null>(null);
  const [portfolioLoading, setPortfolioLoading] = useState(false);

  const [liveBalanceUsd, setLiveBalanceUsd] = useState(10);
  const [liveMelkerCoins, setLiveMelkerCoins] = useState(0);
  const [isMining, setIsMining] = useState(false);
  const [fanDb, setFanDb] = useState(0);
  const [explodingFlash, setExplodingFlash] = useState(false);
  const [hasExploded, setHasExploded] = useState(false);

  const balanceRef = useRef(10);
  const coinsRef = useRef(0);
  const dbRef = useRef(0);
  const explosionsRef = useRef(0);
  const lastSyncRef = useRef(0);

  const persistPortfolio = useCallback(
    async (nextBalance: number, nextCoins: number, nextExplosions: number) => {
      if (!user) return;
      const path = `portfolios/${user.uid}`;
      const roundedBalance = Math.round(nextBalance * 100) / 100;
      const roundedCoins = Math.round(nextCoins * 100) / 100;
      try {
        await updateDoc(doc(db, 'portfolios', user.uid), {
          balanceUsd: roundedBalance,
          melkerCoins: roundedCoins,
          totalExplosions: nextExplosions,
          updatedAt: serverTimestamp(),
        });
        setPortfolio((prev) =>
          prev
            ? {
                ...prev,
                balanceUsd: roundedBalance,
                melkerCoins: roundedCoins,
                totalExplosions: nextExplosions,
              }
            : prev
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  useEffect(() => {
    if (!user) {
      fanAudio.stopFan();
      setIsMining(false);
      setFanDb(0);
      setPortfolio(null);
      setLiveBalanceUsd(10);
      setLiveMelkerCoins(0);
      balanceRef.current = 10;
      coinsRef.current = 0;
      explosionsRef.current = 0;
      dbRef.current = 0;
      return;
    }

    let cancelled = false;
    setPortfolioLoading(true);
    const path = `portfolios/${user.uid}`;
    const ref = doc(db, 'portfolios', user.uid);

    (async () => {
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          if (cancelled) return;
          const data = snap.data() as UserPortfolio;
          setPortfolio(data);
          setLiveBalanceUsd(data.balanceUsd);
          setLiveMelkerCoins(data.melkerCoins);
          balanceRef.current = data.balanceUsd;
          coinsRef.current = data.melkerCoins;
          explosionsRef.current = data.totalExplosions;
        } else {
          await setDoc(ref, {
            uid: user.uid,
            balanceUsd: 10,
            melkerCoins: 0,
            totalExplosions: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          const created = await getDoc(ref);
          if (!cancelled && created.exists()) {
            const data = created.data() as UserPortfolio;
            setPortfolio(data);
            setLiveBalanceUsd(data.balanceUsd);
            setLiveMelkerCoins(data.melkerCoins);
            balanceRef.current = data.balanceUsd;
            coinsRef.current = data.melkerCoins;
            explosionsRef.current = data.totalExplosions;
          }
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      } finally {
        if (!cancelled) setPortfolioLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!isMining) return;

    const TOTAL_MINING_MS = 120_000; // 2 minutes
    const startedAt = Date.now() - Math.max(0, (dbRef.current - 35) / 965) * TOTAL_MINING_MS;
    lastSyncRef.current = Date.now();

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const progress = Math.max(0, Math.min(1, elapsed / TOTAL_MINING_MS));
      const nextDb = 35 + Math.pow(progress, 1.35) * 965;

      dbRef.current = nextDb;
      setFanDb(Math.round(nextDb));
      fanAudio.setIntensity(nextDb);

      // Mined USD & MelkerCoins accelerate smoothly over the 2 minutes
      const speedFactor = 0.6 + progress * 3.4;
      const usdGain = 0.04 * speedFactor;
      const coinGain = 0.2 * speedFactor;

      balanceRef.current += usdGain;
      coinsRef.current += coinGain;
      setLiveBalanceUsd(Math.round(balanceRef.current * 100) / 100);
      setLiveMelkerCoins(Math.round(coinsRef.current * 100) / 100);

      if (progress >= 1) {
        window.clearInterval(interval);
        setIsMining(false);
        fanAudio.playExplosion();
        setExplodingFlash(true);

        const nextExplosions = explosionsRef.current + 1;
        explosionsRef.current = nextExplosions;
        void persistPortfolio(balanceRef.current, coinsRef.current, nextExplosions);

        window.setTimeout(() => {
          setExplodingFlash(false);
          setHasExploded(true);
        }, 650);
        return;
      }

      const now = Date.now();
      if (now - lastSyncRef.current >= 4500) {
        lastSyncRef.current = now;
        void persistPortfolio(balanceRef.current, coinsRef.current, explosionsRef.current);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [isMining, persistPortfolio]);

  const startMining = useCallback(() => {
    if (!user || hasExploded || explodingFlash) return;
    const startDb = Math.max(38, dbRef.current);
    dbRef.current = startDb;
    setFanDb(startDb);
    fanAudio.startFan(startDb);
    setIsMining(true);
  }, [user, hasExploded, explodingFlash]);

  const stopMining = useCallback(async () => {
    setIsMining(false);
    fanAudio.stopFan();
    dbRef.current = 0;
    setFanDb(0);
    await persistPortfolio(balanceRef.current, coinsRef.current, explosionsRef.current);
  }, [persistPortfolio]);

  const toggleMining = useCallback(async () => {
    if (isMining) {
      await stopMining();
    } else {
      startMining();
    }
  }, [isMining, startMining, stopMining]);

  const rebootFromExplosion = useCallback(() => {
    setHasExploded(false);
    setExplodingFlash(false);
    dbRef.current = 0;
    setFanDb(0);
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        portfolio,
        portfolioLoading,
        liveBalanceUsd,
        liveMelkerCoins,
        isMining,
        fanDb,
        explodingFlash,
        hasExploded,
        startMining,
        stopMining,
        toggleMining,
        rebootFromExplosion,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
