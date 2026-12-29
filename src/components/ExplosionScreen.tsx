import { RotateCcw } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export function ExplosionAndErrorView() {
  const { explodingFlash, hasExploded, liveBalanceUsd, rebootFromExplosion } = usePortfolio();

  if (explodingFlash) {
    return (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-br from-white via-amber-300 to-rose-600 animate-explosion-blast"
        role="alert"
      >
        <div className="text-center px-6">
          <p className="font-display text-6xl sm:text-8xl text-[#15040A] uppercase tracking-tight">
            CRITICAL OVERLOAD
          </p>
        </div>
      </div>
    );
  }

  if (!hasExploded) return null;

  return (
    <div className="min-h-screen bg-[#07050A] text-[#FAF7F2] flex items-center justify-center p-6">
      <div className="max-w-lg w-full text-center space-y-6">
        <h1 className="font-display text-5xl sm:text-7xl tracking-tight text-white">
          ERROR 404: Nothing Here
        </h1>
        <p className="text-sm sm:text-base text-purple-100/70 leading-relaxed">
          You left the MelkerMoney miner running until the cooling fan overheated and blew up the
          entire website.
        </p>
        <div className="rounded-xl border border-white/10 bg-[#120B1B] px-4 py-3 text-xs font-mono text-emerald-400">
          Good news: your ${liveBalanceUsd.toFixed(2)} portfolio balance survived in the vault.
        </div>
        <button
          type="button"
          onClick={rebootFromExplosion}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-extrabold text-[#140821] uppercase hover:bg-amber-300 transition-colors min-h-[44px]"
        >
          <RotateCcw className="h-4 w-4" />
          Reboot Website
        </button>
      </div>
    </div>
  );
}
