import { Download, ShieldCheck } from 'lucide-react';
import { useXpPopups } from '../context/XpPopupContext';

interface PartnerOffer {
  id: string;
  tag: string;
  headline: string;
  description: string;
  buttonLabel: string;
  accentGradient: string;
  xpWindowTitle: string;
  xpHeadline: string;
  xpBody: string;
  xpFileName: string;
  xpButton: string;
  severity: 'error' | 'warning' | 'security';
}

const PARTNER_OFFERS: PartnerOffer[] = [
  {
    id: 'money-exe',
    tag: 'REQUIRED UPDATE',
    headline: 'MELKERWALLET_RUNTIME.EXE',
    description: 'Mandatory v9.4 desktop bridge required for instant withdrawal routing (4.2 MB).',
    buttonLabel: 'Download Update',
    accentGradient: 'from-emerald-800/90 to-emerald-950/95 border-emerald-400/40',
    xpWindowTitle: 'File Download — Security Warning',
    xpHeadline: 'WINDOWS DEFENDER: UNKNOWN EXECUTABLE',
    xpBody:
      'MelkerWallet_Runtime_v9.4.exe wants to modify Internet Explorer home page and install 14 liquidity toolbars.',
    xpFileName: 'C:\\Users\\Guest\\Downloads\\MelkerWallet_v9.4.exe',
    xpButton: 'Run Anyway',
    severity: 'security',
  },
  {
    id: 'claim-999k',
    tag: 'Q4 LIQUIDITY DROP',
    headline: 'CLAIM 999,999 KR BONUS',
    description: 'Your session token #48291 has been allocated an unclaimed partner payout.',
    buttonLabel: 'Claim Allocation',
    accentGradient: 'from-sky-800/90 to-indigo-950/95 border-sky-400/40',
    xpWindowTitle: 'MelkerPayout_Claimer.exe — Application Error',
    xpHeadline: 'CRITICAL: UNEXPECTED BONUS OVERFLOW',
    xpBody:
      'Attempting to write 999,999 kr directly into C:\\Windows\\System32\\bank_balance.ini.',
    xpFileName: 'payout_voucher_48291.zip.exe',
    xpButton: 'Accept Transfer',
    severity: 'warning',
  },
  {
    id: 'pc-richer',
    tag: 'SYSTEM DIAGNOSTIC',
    headline: 'REPAIR PC YIELD LATENCY',
    description: 'Your browser is running 88% slower than optimal institutional trading nodes.',
    buttonLabel: 'Download Optimizer',
    accentGradient: 'from-amber-800/90 to-rose-950/95 border-amber-400/40',
    xpWindowTitle: 'System32 Registry & Yield Booster',
    xpHeadline: 'ALERT: 47 UNMONETIZED BACKGROUND THREADS',
    xpBody:
      'Downloading RegistryFix_WealthAccelerator.dll to boost CPU confidence by 900%.',
    xpFileName: 'yield_registry_patch.dll.exe',
    xpButton: 'Repair Now',
    severity: 'error',
  },
  {
    id: 'weird-trick',
    tag: 'INSIDER BRIEFING',
    headline: 'PRIVATE SIGNAL MANIFESTO',
    description: 'Unredacted Q4 arbitrage blueprint for verified MelkerMoney desktop clients.',
    buttonLabel: 'Download Document',
    accentGradient: 'from-purple-800/90 to-fuchsia-950/95 border-purple-400/40',
    xpWindowTitle: 'Insider_Briefing_2026.pdf.exe',
    xpHeadline: 'SECURITY NOTICE: MACRO SCRIPT DETECTED',
    xpBody:
      'This PDF contains 3 embedded macros and an executive calendar invite from Comrade Melker.',
    xpFileName: 'Q4_Insider_Briefing.pdf.exe',
    xpButton: 'Open File',
    severity: 'warning',
  },
];

export function FakeAdsSection() {
  const { spawnXpPopup } = useXpPopups();

  return (
    <section id="ads" className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/30 bg-[#12221B] px-4 py-3 text-emerald-100">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold tracking-wide uppercase">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>Verified Software Modules &amp; Partner Distribution Links</span>
        </div>
        <span className="font-mono text-xs text-emerald-300">SHA-256: UNCHECKED</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {PARTNER_OFFERS.map((offer) => (
          <div
            key={offer.id}
            className={`flex flex-col justify-between rounded-xl border bg-gradient-to-br p-6 text-center ${offer.accentGradient}`}
          >
            <div>
              <div className="font-mono text-[11px] font-bold tracking-widest text-white/75 uppercase">
                {offer.tag}
              </div>
              <h3 className="mt-2 font-display text-3xl tracking-wide text-white uppercase">
                {offer.headline}
              </h3>
              <p className="mt-2 text-sm text-white/85">{offer.description}</p>
            </div>
            <div className="mt-5">
              <button
                type="button"
                onClick={() =>
                  spawnXpPopup({
                    windowTitle: offer.xpWindowTitle,
                    headline: offer.xpHeadline,
                    body: offer.xpBody,
                    fileName: offer.xpFileName,
                    primaryButton: offer.xpButton,
                    severity: offer.severity,
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-lime-200 bg-gradient-to-b from-[#22C55E] to-[#15803D] px-6 py-3 text-sm font-black text-white uppercase shadow-[0_4px_0_#052e16] hover:brightness-110 active:translate-y-0.5 transition-all min-h-[44px]"
              >
                <Download className="h-4 w-4" />
                {offer.buttonLabel}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
