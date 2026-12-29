import React, { createContext, useCallback, useContext, useState } from 'react';
import { fanAudio } from '../lib/fanAudio';

export interface XpPopupSpec {
  id: number;
  windowTitle: string;
  headline: string;
  body: string;
  fileName: string;
  primaryButton: string;
  severity: 'error' | 'warning' | 'security';
  offsetX: number;
  offsetY: number;
}

interface XpPopupContextValue {
  popups: XpPopupSpec[];
  spawnXpPopup: (
    spec: Omit<XpPopupSpec, 'id' | 'offsetX' | 'offsetY'>
  ) => void;
  closeXpPopup: (id: number) => void;
  closeAllXpPopups: () => void;
}

const XpPopupContext = createContext<XpPopupContextValue | null>(null);

export function XpPopupProvider({ children }: { children: React.ReactNode }) {
  const [popups, setPopups] = useState<XpPopupSpec[]>([]);

  const spawnXpPopup = useCallback(
    (spec: Omit<XpPopupSpec, 'id' | 'offsetX' | 'offsetY'>) => {
      fanAudio.playXpErrorSound();
      const id = Date.now() + Math.floor(Math.random() * 10_000);
      setPopups((prev) => {
        const step = prev.length % 5;
        const offsetX = (step - 2) * 26 + Math.round((Math.random() - 0.5) * 28);
        const offsetY = (step - 2) * 24 + Math.round((Math.random() - 0.5) * 24);
        return [...prev.slice(-5), { ...spec, id, offsetX, offsetY }];
      });
    },
    []
  );

  const closeXpPopup = useCallback((id: number) => {
    setPopups((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const closeAllXpPopups = useCallback(() => {
    setPopups([]);
  }, []);

  return (
    <XpPopupContext.Provider
      value={{ popups, spawnXpPopup, closeXpPopup, closeAllXpPopups }}
    >
      {children}
    </XpPopupContext.Provider>
  );
}

export function useXpPopups() {
  const ctx = useContext(XpPopupContext);
  if (!ctx) {
    throw new Error('useXpPopups must be used inside XpPopupProvider');
  }
  return ctx;
}
