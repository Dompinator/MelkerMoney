import { useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowUpRight,
  Download,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Volume2,
  VolumeX,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePortfolio } from '../context/PortfolioContext';
import { useXpPopups } from '../context/XpPopupContext';
import { resolveMediaUrl } from '../lib/validation';

interface HeroVaultProps {
  onOpenPortfolio?: () => void;
}

const CHART_SETS: Record<'1H' | '24H' | '7D' | '2099', { points: string; gain: string }> = {
  '1H': {
    points: '0,108 32,102 64,96 96,99 128,84 160,72 192,66 224,42 256,28 288,12',
    gain: '+412.8%',
  },
  '24H': {
    points: '0,114 32,109 64,92 96,86 128,74 160,55 192,48 224,22 256,14 288,5',
    gain: '+2,940.1%',
  },
  '7D': {
    points: '0,116 32,112 64,104 96,80 128,68 160,40 192,31 224,18 256,9 288,3',
    gain: '+18,220.4%',
  },
  '2099': {
    points: '0,118 32,115 64,110 96,95 128,60 160,34 192,18 224,8 256,4 288,2',
    gain: '+994,100%',
  },
};

export function HeroVault({ onOpenPortfolio }: HeroVaultProps) {
  const { user, signInWithGoogle } = useAuth();
  const { liveBalanceUsd } = usePortfolio();
  const { spawnXpPopup } = useXpPopups();

  const videoRef = useRef<HTMLVideoElement>(null);
  const [adMuted, setAdMuted] = useState(true);

  const [timeframe, setTimeframe] = useState<'1H' | '24H' | '7D' | '2099'>('24H');
  const [depositInput, setDepositInput] = useState(10);
  const [mlkrPrice, setMlkrPrice] = useState(482.14);
  const [threatCount, setThreatCount] = useState(47);

  const clientPlatform =
    typeof navigator !== 'undefined' ? navigator.platform || 'Win32' : 'Win32';
  const screenRes =
    typeof window !== 'undefined'
      ? `${window.screen.width}x${window.screen.height}`
      : '1920x1080';

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMlkrPrice((p) => +(p + (Math.random() * 6.4 - 1.1)).toFixed(2));
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setThreatCount((c) => (c < 64 ? c + 1 : 47));
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  const toggleAdSound = () => {
    if (!videoRef.current) return;
    const nextMuted = !adMuted;
    videoRef.current.muted = nextMuted;
    if (!nextMuted) {
      void videoRef.current.play();
    }
    setAdMuted(nextMuted);
  };

  const chart = CHART_SETS[timeframe];
  const multiplier =
    timeframe === '1H' ? 41.28 : timeframe === '24H' ? 294.01 : timeframe === '7D' ? 1822.04 : 99410;
  const projectedUsd = depositInput * multiplier;

  const triggerRuntimePopup = (mirrorName = 'MelkerRuntime_x64.exe') => {
    spawnXpPopup({
      windowTitle: `${mirrorName} — Windows Security Warning`,
      headline: `CRITICAL: ${threatCount} UNVERIFIED SYSTEM MODULES DETECTED`,
      body: `Host ${clientPlatform} (${screenRes}) requires ${mirrorName} to unlock full MelkerMoney payouts and patch browser memory.`,
      fileName: `C:\\Users\\Guest\\Downloads\\${mirrorName}`,
      primaryButton: 'Run Installer',
      severity: 'error',
    });
  };

  return (
    <>
      {/* Urgent Flashing Hazard & Threat Ticker */}
      <div className="hazard-bar h-2 w-full" aria-hidden="true" />
      <div className="overflow-hidden border-b-2 border-red-500 bg-[#B91C1C] text-white py-2">
        <div className="marquee-track font-mono text-xs font-extrabold tracking-wide uppercase tabular-nums">
          <span className="px-6">
            URGENT NOTICE: HOST {clientPlatform} ({screenRes}) HAS {threatCount} UNPATCHED MODULES ·
            FLASH RUNTIME OUTDATED (v9.1) · 1 UNCLAIMED PAYOUT WAITING · MLKR ${mlkrPrice.toFixed(2)}
          </span>
          <span className="px-6" aria-hidden="true">
            URGENT NOTICE: HOST {clientPlatform} ({screenRes}) HAS {threatCount} UNPATCHED MODULES ·
            FLASH RUNTIME OUTDATED (v9.1) · 1 UNCLAIMED PAYOUT WAITING · MLKR ${mlkrPrice.toFixed(2)}
          </span>
        </div>
      </div>

      <section id="vault" className="mx-auto max-w-6xl px-4 pt-6 pb-10 sm:px-6">
        {/* Inline Fake Browser Outdated / Virus Alert Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-[#FFCC00] bg-[#2D0909] px-4 py-3 text-white shadow-[0_0_25px_rgba(220,38,38,0.35)]">
          <div className="flex items-center gap-3">
            <AlertOctagon className="h-6 w-6 text-[#FFCC00] shrink-0 animate-urgent-flash" />
            <div className="text-xs sm:text-sm">
              <span className="font-extrabold text-[#FFCC00] uppercase">
                SECURITY ALERT ({threatCount} THREATS ON {clientPlatform}):
              </span>{' '}
              <span className="text-red-100">
                Your browser plugin is critically outdated. Immediate driver update recommended before
                accessing MelkerMoney withdrawals.
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => triggerRuntimePopup('MelkerFlashUpdate_2026.exe')}
            className="inline-flex items-center gap-2 rounded-md border-2 border-lime-200 bg-[#16A34A] px-4 py-2 text-xs font-black text-white uppercase tracking-wide hover:bg-[#22C55E] transition-colors shrink-0 min-h-[40px]"
          >
            <Download className="h-4 w-4" />
            Update Runtime Now
          </button>
        </div>

        {/* First-Sight Hero Grid with Embedded Guru Video Ad */}
        <div className="grid gap-5 lg:grid-cols-[1.05fr_270px_0.9fr] items-stretch rounded-xl border-2 border-amber-300/70 bg-[#140821] p-5 sm:p-6 shadow-[0_0_40px_rgba(161,0,255,0.28)]">
          {/* Column 1: Shady Download CTAs & Mirrors */}
          <div className="flex flex-col justify-between gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-mono font-bold uppercase">
                <span className="inline-flex items-center gap-1 text-lime-400">
                  <ShieldCheck className="h-4 w-4" />
                  100% VERIFIED CLEAN*
                </span>
                <span className="text-white/30">|</span>
                <span className="inline-flex items-center gap-1 text-red-400 animate-urgent-flash">
                  <ShieldAlert className="h-4 w-4" />
                  PORT 443 UNPROTECTED
                </span>
              </div>

              <h1
                className="mt-3 font-display text-4xl leading-[0.94] tracking-tight text-[#FAF7F2] uppercase sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                <span className="text-lime-400">MELKERMONEY</span> PRO CLIENT v9.4
              </h1>

              <p className="mt-3 text-sm text-purple-100/85 leading-relaxed">
                Direct automated wealth extraction &amp; browser yield acceleration. Detected{' '}
                <strong className="text-amber-300 font-mono">{screenRes}</strong> display on{' '}
                <strong className="text-amber-300 font-mono">{clientPlatform}</strong> — your terminal
                is pre-approved for instant liquidity routing.
              </p>

              <div className="mt-5 grid gap-3">
                <button
                  type="button"
                  onClick={() => triggerRuntimePopup('MelkerMoney_DirectSetup.exe')}
                  className="flex items-center justify-center gap-2.5 rounded-lg border-2 border-lime-200 bg-gradient-to-b from-[#22C55E] to-[#15803D] px-5 py-3.5 text-sm font-black text-white uppercase tracking-wide shadow-[0_4px_0_#052e16] hover:brightness-110 active:translate-y-0.5 transition-all min-h-[50px]"
                >
                  <Download className="h-5 w-5" />
                  DOWNLOAD NOW (4.2 MB)
                </button>

                {user && onOpenPortfolio ? (
                  <button
                    type="button"
                    onClick={onOpenPortfolio}
                    className="flex items-center justify-center gap-2 rounded-lg border-2 border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 px-5 py-3.5 text-sm font-black text-[#1A0800] uppercase tracking-wide shadow-[0_4px_0_#451a03] hover:brightness-105 transition-all min-h-[50px] tabular-nums"
                  >
                    <Wallet className="h-5 w-5" />
                    OPEN PORTFOLIO (${liveBalanceUsd.toFixed(2)})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    className="flex items-center justify-center gap-2 rounded-lg border-2 border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 px-5 py-3.5 text-sm font-black text-[#1A0800] uppercase tracking-wide shadow-[0_4px_0_#451a03] hover:brightness-105 transition-all min-h-[50px]"
                  >
                    <Lock className="h-5 w-5" />
                    CLAIM $10 ACCOUNT NOW
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-dashed border-amber-300/60 bg-[#0D0516] p-3">
              <div className="mb-2 flex items-center justify-between text-[11px] font-mono font-bold text-amber-300 uppercase">
                <span>Fast Mirrors (Select One)</span>
                <span className="text-lime-400">99.9 MB/s</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => triggerRuntimePopup('Mirror1_FastInstaller.exe')}
                  className="rounded border border-lime-300/60 bg-lime-600/90 px-2 py-2 text-[11px] font-extrabold text-white uppercase hover:bg-lime-500 transition-colors"
                >
                  Mirror 1
                </button>
                <button
                  type="button"
                  onClick={() => triggerRuntimePopup('Mirror2_TurboZip.zip.exe')}
                  className="rounded border border-amber-300/60 bg-amber-600/90 px-2 py-2 text-[11px] font-extrabold text-white uppercase hover:bg-amber-500 transition-colors"
                >
                  Mirror 2
                </button>
                <button
                  type="button"
                  onClick={() => triggerRuntimePopup('Mirror3_DriverFix.msi')}
                  className="rounded border border-cyan-300/60 bg-cyan-600/90 px-2 py-2 text-[11px] font-extrabold text-white uppercase hover:bg-cyan-500 transition-colors"
                >
                  Mirror 3
                </button>
              </div>
            </div>
          </div>

          {/* Column 2: Official First-Sight Guru Video Ad */}
          <div className="flex flex-col justify-between rounded-xl border-2 border-amber-300 bg-[#090310] overflow-hidden shadow-[0_0_25px_rgba(250,204,21,0.22)]">
            <div className="flex items-center justify-between bg-amber-400 px-3 py-1.5 text-[11px] font-black text-[#180724] uppercase">
              <span>Sponsored Broadcast</span>
              <span className="font-mono">CEO OF RICH</span>
            </div>

            <div className="relative flex-1 min-h-[360px] bg-black">
              <video
                ref={videoRef}
                src={resolveMediaUrl('/assets/aistudio/GURU_Melkers_dropshipping-sajt_87f9255e.mp4')}
                autoPlay
                muted
                loop
                playsInline
                controls
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={toggleAdSound}
                className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-lg border border-amber-300/70 bg-black/80 px-2.5 py-1.5 text-[11px] font-bold text-amber-300 hover:bg-black transition-colors"
              >
                {adMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                <span>{adMuted ? 'Unmute Ad' : 'Sound On'}</span>
              </button>
            </div>
          </div>

          {/* Column 3: Live Index + Inline Host Threat Diagnostic */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/15 bg-[#0C0514] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-purple-200/65">
                  MLKR Yield Index
                </div>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-extrabold text-white tabular-nums">
                    ${mlkrPrice.toFixed(2)}
                  </span>
                  <span className="inline-flex items-center font-mono text-xs font-bold text-lime-400 tabular-nums">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    {chart.gain}
                  </span>
                </div>
              </div>

              <div className="flex rounded-lg bg-[#190E29] p-1 border border-white/10 text-[11px] font-mono font-bold">
                {(['1H', '24H', '7D', '2099'] as const).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    className={`rounded-md px-2 py-1 transition-colors ${
                      timeframe === tf
                        ? 'bg-amber-400 text-[#140821]'
                        : 'text-purple-200/70 hover:text-white'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#07030D] p-2.5">
              <svg viewBox="0 0 288 120" className="h-28 w-full overflow-visible" aria-hidden="true">
                <defs>
                  <linearGradient id="melkerChartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#84CC16" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#84CC16" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <polygon points={`0,120 ${chart.points} 288,120`} fill="url(#melkerChartGrad)" />
                <polyline
                  fill="none"
                  stroke="#84CC16"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  points={chart.points}
                />
              </svg>
            </div>

            <div className="rounded-lg border border-red-500/60 bg-red-950/35 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono font-bold">
                <span className="inline-flex items-center gap-1.5 text-red-300">
                  <AlertTriangle className="h-4 w-4 text-amber-300" />
                  LIVE HOST RISK: HIGH
                </span>
                <span className="text-amber-300 tabular-nums">{threatCount} Issues</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-red-100/85">
                <span>Detected: {clientPlatform} · Unencrypted</span>
                <button
                  type="button"
                  onClick={() => triggerRuntimePopup('SystemShield_RepairTool.exe')}
                  className="rounded bg-red-600 px-2.5 py-1 font-bold text-white uppercase hover:bg-red-500 shrink-0"
                >
                  Fix All
                </button>
              </div>
            </div>

            <div className="space-y-2 border-t border-white/10 pt-3">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="deposit-sim" className="font-semibold text-purple-200/80">
                  Capital Simulator ($)
                </label>
                <span className="font-mono font-bold text-white tabular-nums">${depositInput}</span>
              </div>
              <input
                id="deposit-sim"
                type="range"
                min={10}
                max={1000}
                step={10}
                value={depositInput}
                onChange={(e) => setDepositInput(Number(e.target.value))}
                className="w-full accent-lime-400 cursor-pointer"
              />
              <div className="flex items-center justify-between rounded-lg bg-[#180E27] px-3 py-2 text-xs">
                <span className="text-purple-200/70">Projected Output ({timeframe})</span>
                <span className="font-mono text-sm font-extrabold text-lime-400 tabular-nums">
                  ${projectedUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Fake Shady Antivirus & Certification Seals Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-lime-400/30 bg-[#0D1A12] px-5 py-3 text-xs">
          <span className="font-mono font-bold uppercase tracking-wider text-lime-300">
            Certified &amp; Audited By
          </span>
          <span className="font-display tracking-wider text-sm text-white uppercase">
            McMelker Antivirus
          </span>
          <span className="font-display tracking-wider text-sm text-amber-300 uppercase">
            TrustMeBro Financial
          </span>
          <span className="font-display tracking-wider text-sm text-white uppercase">
            SSL-9000 Unencrypted
          </span>
          <span className="font-display tracking-wider text-sm text-lime-300 uppercase">
            Zero-Wait Download Guild
          </span>
        </div>
      </section>
    </>
  );
}
