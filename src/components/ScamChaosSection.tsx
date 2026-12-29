import { useEffect, useState } from 'react';
import {
  Activity,
  Bug,
  CheckCircle2,
  Cpu,
  Download,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useXpPopups } from '../context/XpPopupContext';

interface PayoutRow {
  id: number;
  time: string;
  member: string;
  method: string;
  amount: string;
}

const INITIAL_PAYOUTS: PayoutRow[] = [
  { id: 1, time: '10:42:18', member: '@bengt_boras', method: 'Direct Wire', amount: '$42,900.00' },
  { id: 2, time: '10:42:14', member: '@pigeon_holdings', method: 'MelkerPay', amount: '$18,450.00' },
  { id: 3, time: '10:42:09', member: '@grandma_cto', method: 'Lunar Swift', amount: '$91,200.00' },
  { id: 4, time: '10:42:02', member: '@toaster_malmo', method: 'Crypto Bridge', amount: '$6,750.00' },
];

const EXTRA_MEMBERS = [
  '@lunar_melker',
  '@brownie_capital',
  '@sheriff_west',
  '@executive_nap',
  '@nordic_yacht_club',
  '@printer_repair_llc',
];

const METHODS = ['Direct Wire', 'MelkerPay', 'Lunar Swift', 'Offshore Express'];

const DETECTED_FILES = [
  { name: 'C:\\Windows\\System32\\unmonetized_mouse.sys', severity: 'HIGH RISK' },
  { name: 'AppData\\Local\\Temp\\snack_tracker_2004.dll', severity: 'CRITICAL' },
  { name: 'HKEY_CURRENT_USER\\Software\\MelkerToolbar', severity: 'PERSISTENT' },
  { name: 'C:\\Users\\Public\\missing_helicopter_license.exe', severity: 'SUSPICIOUS' },
];

export function ScamChaosSection() {
  const { spawnXpPopup } = useXpPopups();

  const [payouts, setPayouts] = useState<PayoutRow[]>(INITIAL_PAYOUTS);
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'infected' | 'cleaned'>('idle');
  const [scanProgress, setScanProgress] = useState(0);

  const [ramDodgeCount, setRamDodgeCount] = useState(0);
  const [ramOffset, setRamOffset] = useState({ x: 0, y: 0 });
  const [cookieSaved, setCookieSaved] = useState(false);

  const [consentEssential] = useState(true);
  const [consentTelemetry, setConsentTelemetry] = useState(true);
  const [consentDesktop, setConsentDesktop] = useState(true);

  const clientPlatform =
    typeof navigator !== 'undefined' ? navigator.platform || 'Unknown Host' : 'Unknown Host';
  const screenRes =
    typeof window !== 'undefined'
      ? `${window.screen.width}x${window.screen.height}`
      : '1920x1080';

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      const timeStr = now.toTimeString().slice(0, 8);
      const member = EXTRA_MEMBERS[Math.floor(Math.random() * EXTRA_MEMBERS.length)];
      const method = METHODS[Math.floor(Math.random() * METHODS.length)];
      const amount = `$${(Math.floor(Math.random() * 750) * 100 + 450).toLocaleString('en-US')}.00`;
      setPayouts((prev) => [{ id: Date.now(), time: timeStr, member, method, amount }, ...prev.slice(0, 4)]);
    }, 3500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (scanState !== 'scanning') return;
    setScanProgress(10);
    const timer = window.setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          setScanState('infected');
          return 100;
        }
        return Math.min(100, prev + 16);
      });
    }, 220);
    return () => window.clearInterval(timer);
  }, [scanState]);

  const handleRamHover = () => {
    if (ramDodgeCount < 2) {
      setRamDodgeCount((c) => c + 1);
      setRamOffset({
        x: Math.round((Math.random() - 0.5) * 110),
        y: Math.round((Math.random() - 0.5) * 26),
      });
    }
  };

  const handleRamDownload = () => {
    setRamOffset({ x: 0, y: 0 });
    spawnXpPopup({
      windowTitle: 'DDR9_64GB_Expansion.exe — Setup Wizard',
      headline: 'ALLOCATING 64 GB SYSTEM MEMORY...',
      body: `Detected ${screenRes} display on ${clientPlatform}. Writing virtual memory modules directly to browser cache.`,
      fileName: 'melker_ddr9_64gb_installer.exe',
      primaryButton: 'Install Memory',
      severity: 'warning',
    });
  };

  const handleDiagnosticAlert = () => {
    spawnXpPopup({
      windowTitle: 'Windows Security Center — Critical Alert',
      headline: 'UNAUTHORIZED NON-BILLIONAIRE SESSION DETECTED',
      body: `Host ${clientPlatform} (${screenRes}) is operating without MelkerShield Pro. Run MelkerGuard_Patch.exe immediately.`,
      fileName: 'C:\\Windows\\System32\\melkershield_pro.exe',
      primaryButton: 'Run Patch',
      severity: 'error',
    });
  };

  return (
    <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 space-y-6">
      {/* Live Global Settlement Ledger */}
      <div className="rounded-2xl border border-white/12 bg-[#160C24] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Activity className="h-4 w-4 text-emerald-400" />
            <h3 className="font-display text-xl tracking-wide text-white uppercase">
              Live Member Payout Ledger
            </h3>
          </div>
          <button
            type="button"
            onClick={handleDiagnosticAlert}
            className="rounded-lg border border-amber-300/40 bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-400/25 transition-colors"
          >
            Download Audit Log (.exe)
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#10071B] text-purple-200/65 uppercase font-mono">
              <tr>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Account</th>
                <th className="px-5 py-3">Settlement Rail</th>
                <th className="px-5 py-3 text-right">Disbursed</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 font-mono tabular-nums">
              {payouts.map((row) => (
                <tr key={row.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3 text-purple-200/70">{row.time}</td>
                  <td className="px-5 py-3 font-bold text-amber-300">{row.member}</td>
                  <td className="px-5 py-3 text-purple-100/80">{row.method}</td>
                  <td className="px-5 py-3 text-right font-bold text-emerald-400">{row.amount}</td>
                  <td className="px-5 py-3 text-right text-emerald-300">Settled</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Endpoint Security Scanner + Hardware Memory & Telemetry */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Browser-Aware Endpoint Scanner */}
        <div className="rounded-2xl border border-rose-400/35 bg-[#160C24] p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-rose-300">
                MelkerGuard Endpoint Monitor
              </span>
              <Bug className="h-5 w-5 text-rose-400" />
            </div>
            <h3 className="mt-2 font-display text-3xl text-white uppercase tracking-wide">
              Host Security &amp; Integrity Scan
            </h3>
            <p className="mt-1.5 text-sm text-purple-100/75">
              Target detected: <span className="font-mono text-amber-300">{clientPlatform}</span> ·{' '}
              <span className="font-mono text-amber-300">{screenRes}</span>. Verify browser session
              integrity before initiating high-value withdrawals.
            </p>
          </div>

          {scanState === 'idle' && (
            <div className="rounded-xl border border-white/10 bg-[#10071B] p-4 text-xs text-purple-200/75">
              Last system scan: Never. Unverified registry hooks may reduce withdrawal velocity.
            </div>
          )}

          {scanState === 'scanning' && (
            <div className="space-y-2 rounded-xl border border-amber-300/30 bg-[#10071B] p-4">
              <div className="flex justify-between font-mono text-xs text-amber-300 tabular-nums">
                <span>Inspecting {clientPlatform} memory blocks...</span>
                <span>{scanProgress}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-amber-400 transition-all duration-150"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>
            </div>
          )}

          {scanState === 'infected' && (
            <div className="space-y-2 rounded-xl border border-rose-400/40 bg-rose-950/35 p-4">
              <div className="flex items-center gap-2 text-xs font-extrabold text-rose-300 uppercase">
                <ShieldAlert className="h-4 w-4" />
                <span>4 Critical System Anomalies Detected</span>
              </div>
              <ul className="space-y-1.5 font-mono text-[11px]">
                {DETECTED_FILES.map((t) => (
                  <li key={t.name} className="flex items-center justify-between gap-2 text-rose-100">
                    <span className="truncate">{t.name}</span>
                    <span className="text-amber-300 shrink-0">{t.severity}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {scanState === 'cleaned' && (
            <div className="flex items-center gap-2.5 rounded-xl border border-emerald-400/40 bg-emerald-950/35 p-4 text-xs font-bold text-emerald-300">
              <ShieldCheck className="h-5 w-5 shrink-0" />
              <span>Patch installer queued. Host integrity marked as Temporarily Compliant.</span>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {scanState !== 'infected' ? (
              <button
                type="button"
                onClick={() => setScanState('scanning')}
                disabled={scanState === 'scanning'}
                className="flex-1 rounded-xl bg-rose-500 px-4 py-3 text-xs font-extrabold text-white uppercase tracking-wide hover:bg-rose-400 disabled:opacity-60 transition-colors min-h-[44px]"
              >
                {scanState === 'scanning' ? 'Auditing Host...' : 'Run System Audit'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setScanState('cleaned');
                  spawnXpPopup({
                    windowTitle: 'MelkerGuard_Hotfix_KB999.exe',
                    headline: 'REMOVING 4 CRITICAL ANOMALIES...',
                    body: 'Quarantining unauthorized browser cookies and applying MelkerRootCertificate.cer to your system store.',
                    fileName: 'MelkerGuard_Hotfix_x64.exe',
                    primaryButton: 'Finish Quarantine',
                    severity: 'security',
                  });
                }}
                className="flex-1 rounded-xl bg-emerald-400 px-4 py-3 text-xs font-extrabold text-[#0B1912] uppercase tracking-wide hover:bg-emerald-300 transition-colors min-h-[44px]"
              >
                Download Quarantine Patch (.exe)
              </button>
            )}
          </div>
        </div>

        {/* Memory Expansion + Weird Telemetry Consent */}
        <div className="rounded-2xl border border-cyan-400/35 bg-[#160C24] p-6 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-300">
                Client Hardware Provisioning
              </span>
              <Cpu className="h-5 w-5 text-cyan-300" />
            </div>
            <h3 className="mt-2 font-display text-3xl text-white uppercase tracking-wide">
              Cloud RAM Expansion (64 GB)
            </h3>
            <p className="mt-1.5 text-sm text-purple-100/75">
              Prevent browser crashes during high-frequency MelkerMoney mining with instant DDR9
              virtual allocation.
            </p>
          </div>

          <div className="relative flex min-h-[82px] items-center justify-center rounded-xl border border-white/10 bg-[#10071B] p-4 overflow-hidden">
            <button
              type="button"
              onMouseEnter={handleRamHover}
              onClick={handleRamDownload}
              style={{
                transform: `translate(${ramOffset.x}px, ${ramOffset.y}px)`,
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-extrabold text-[#061820] uppercase tracking-wide hover:bg-cyan-300 transition-transform duration-150 min-h-[42px]"
            >
              <Download className="h-4 w-4" />
              {ramDodgeCount > 0 && ramDodgeCount < 2
                ? 'Confirm Hardware Download'
                : 'Download 64 GB RAM Module'}
            </button>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#10071B] p-4 space-y-2.5 text-xs">
            <div className="font-bold text-amber-200">Data &amp; Telemetry Preferences</div>
            <label className="flex items-center gap-2 text-purple-100/75">
              <input type="checkbox" checked={consentEssential} disabled className="accent-amber-400" />
              <span>Essential session cookies (Required)</span>
            </label>
            <label className="flex items-center gap-2 text-purple-100/85 cursor-pointer">
              <input
                type="checkbox"
                checked={consentTelemetry}
                onChange={(e) => setConsentTelemetry(e.target.checked)}
                className="accent-amber-400"
              />
              <span>Share snack preferences &amp; REM sleep metrics with partners</span>
            </label>
            <label className="flex items-center gap-2 text-purple-100/85 cursor-pointer">
              <input
                type="checkbox"
                checked={consentDesktop}
                onChange={(e) => setConsentDesktop(e.target.checked)}
                className="accent-amber-400"
              />
              <span>Allow Melker to reorganize desktop shortcuts alphabetically</span>
            </label>

            <div className="pt-1 flex items-center justify-between gap-2">
              {cookieSaved ? (
                <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Preferences synced to Cayman Node #4
                </span>
              ) : (
                <span className="text-[11px] text-purple-200/55">
                  Updated policy effective until 2099
                </span>
              )}
              <button
                type="button"
                onClick={() => setCookieSaved(true)}
                className="rounded-lg bg-amber-400 px-3 py-1.5 text-[11px] font-bold text-[#140821] hover:bg-amber-300"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
