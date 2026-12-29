import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Fan,
  Flame,
  Landmark,
  Pickaxe,
  Square,
  Volume2,
  Wallet,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useXpPopups } from '../context/XpPopupContext';
import { fanAudio } from '../lib/fanAudio';
import { IosNotificationBanner } from './IosNotificationBanner';

interface PortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function getFanStatusLabel(intensity: number, isMining: boolean): string {
  if (!isMining || intensity <= 0) return 'Cooling Fan Standby';
  if (intensity < 200) return 'Cooling Fan: Warming Up';
  if (intensity < 450) return 'Cooling Fan: Spinning Fast';
  if (intensity < 750) return 'Cooling Fan: Running Hot';
  return 'Cooling Fan: Critical Vibration';
}

export function PortfolioModal({ isOpen, onClose }: PortfolioModalProps) {
  const {
    portfolio,
    portfolioLoading,
    liveBalanceUsd,
    liveMelkerCoins,
    isMining,
    fanDb,
    toggleMining,
  } = usePortfolio();
  const { spawnXpPopup } = useXpPopups();

  const [tab, setTab] = useState<'vault' | 'withdraw'>('vault');

  // Absurd Withdraw to Bank state
  const [bankName, setBankName] = useState('Swedbank (Yacht Division)');
  const [withdrawAmount, setWithdrawAmount] = useState('10.00');
  const [yachtName, setYachtName] = useState('');
  const [brownieCount, setBrownieCount] = useState('1');
  const [delusionLevel, setDelusionLevel] = useState(850);
  const [hasHelicopter, setHasHelicopter] = useState(false);
  const [notAccountant, setNotAccountant] = useState(false);
  const [acceptLaughing, setAcceptLaughing] = useState(false);

  const [withdrawStage, setWithdrawStage] = useState<'form' | 'sending' | 'code' | 'done'>('form');
  const [bankCode, setBankCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [withdrawError, setWithdrawError] = useState<string | null>(null);
  const [iosNotifVisible, setIosNotifVisible] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setIosNotifVisible(false);
    }
  }, [isOpen]);

  const handleRequestCode = (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError(null);

    const parsedAmount = Number(withdrawAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > liveBalanceUsd) {
      setWithdrawError(`Enter an amount between $0.01 and $${liveBalanceUsd.toFixed(2)}.`);
      return;
    }
    if (yachtName.trim().length < 2) {
      setWithdrawError("You must enter your Mother's Maiden Yacht Name.");
      return;
    }
    if (Number(brownieCount) < 1) {
      setWithdrawError('Minimum 1 brownie in your kitchen is required by Swedish Yacht Law.');
      return;
    }
    if (!hasHelicopter || !notAccountant || !acceptLaughing) {
      setWithdrawError('All three mandatory regulatory absurdities must be confirmed.');
      return;
    }

    setWithdrawStage('sending');
    const generated = String(Math.floor(100000 + Math.random() * 900000));
    setBankCode(generated);
    setEnteredCode('');

    window.setTimeout(() => {
      setWithdrawStage('code');
      setIosNotifVisible(true);
      fanAudio.playIosPingSound();
    }, 950);
  };

  const handleVerifyBankCode = (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError(null);
    const cleaned = enteredCode.replace(/\s+/g, '');
    if (cleaned !== bankCode) {
      fanAudio.playXpErrorSound();
      setWithdrawError('Wrong code! Check the iPhone notification at the top of your screen.');
      return;
    }

    setIosNotifVisible(false);
    setWithdrawStage('done');
    spawnXpPopup({
      windowTitle: 'BankTransfer_Bridge_v2.exe — Error',
      headline: 'TRANSFER REJECTED BY CENTRAL BANK',
      body: `${bankName} declined $${Number(withdrawAmount).toFixed(2)} because "${yachtName}" is not recognized as a legal clearing entity. Payout moved to "Pending Since 2004".`,
      fileName: 'swift_payout_receipt.exe',
      primaryButton: 'Accept Fate',
      severity: 'error',
    });
  };

  if (!isOpen) return null;

  const intensityPercent = Math.min(100, Math.max(0, (fanDb / 1000) * 100));
  const barCount = 16;

  return (
    <>
      <IosNotificationBanner
        visible={iosNotifVisible}
        code={bankCode}
        bankName={bankName.split(' ')[0]}
        onUseCode={(c) => {
          setEnteredCode(c);
          setIosNotifVisible(false);
        }}
        onDismiss={() => setIosNotifVisible(false)}
      />

      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="portfolio-modal-title"
        onClick={onClose}
      >
        <div
          className={`relative max-h-[90vh] overflow-y-auto w-full max-w-xl rounded-2xl border bg-[#170D24] p-6 sm:p-7 text-[#FAF7F2] transition-colors ${
            fanDb >= 750
              ? 'border-rose-400 shadow-[0_0_50px_rgba(244,63,94,0.35)]'
              : 'border-amber-300/45'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portfolio"
            className="absolute top-4 right-4 rounded-lg p-1.5 text-purple-200/70 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                {tab === 'withdraw' ? (
                  <Landmark className="h-6 w-6" />
                ) : (
                  <Wallet className="h-6 w-6" />
                )}
              </div>
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-400">
                  MelkerMoney Vault Account
                </p>
                <h2
                  id="portfolio-modal-title"
                  className="font-display text-3xl tracking-wide text-amber-300 uppercase"
                >
                  {tab === 'withdraw' ? 'Withdraw to Bank' : 'Your Portfolio'}
                </h2>
              </div>
            </div>

            {tab === 'withdraw' && (
              <button
                type="button"
                onClick={() => {
                  setTab('vault');
                  setWithdrawStage('form');
                  setWithdrawError(null);
                  setIosNotifVisible(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-purple-100 hover:bg-white/10"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            )}
          </div>

          {portfolioLoading ? (
            <div className="py-12 text-center text-sm text-purple-200/75">
              Loading your vault balance...
            </div>
          ) : tab === 'vault' ? (
            <div className="mt-6 space-y-5">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-amber-300/30 bg-[#10071B] p-4 sm:col-span-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-purple-200/70">
                    Total Cash Balance
                  </div>
                  <div className="mt-1 font-display text-4xl sm:text-5xl text-emerald-400 tabular-nums">
                    ${liveBalanceUsd.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                  <div className="mt-1 text-[11px] text-purple-200/60">
                    Started with $10.00 welcome bonus
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#10071B] p-4 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-purple-200/70">
                      MelkerCoins
                    </div>
                    <div className="mt-1 font-mono text-xl font-bold text-amber-300 tabular-nums">
                      {liveMelkerCoins.toFixed(1)}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 text-[11px] text-purple-200/65">
                    <Flame className="h-3.5 w-3.5 text-rose-400" />
                    <span className="tabular-nums">
                      {portfolio?.totalExplosions ?? 0} server explosions
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/12 bg-[#10071B] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Volume2
                      className={`h-4 w-4 ${
                        fanDb >= 750
                          ? 'text-rose-400'
                          : isMining
                            ? 'text-amber-300'
                            : 'text-purple-200/60'
                      }`}
                    />
                    <span className="text-xs font-bold uppercase tracking-wider text-purple-100">
                      {getFanStatusLabel(fanDb, isMining)}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-200/75">
                    <Fan className={`h-4 w-4 ${isMining ? 'animate-spin text-amber-300' : ''}`} />
                    {isMining ? 'Rig Active' : 'Rig Idle'}
                  </span>
                </div>

                <div className="flex h-16 items-end gap-1.5 rounded-lg bg-[#090410] p-2.5 border border-white/5">
                  {Array.from({ length: barCount }).map((_, idx) => {
                    const threshold = ((idx + 1) / barCount) * 100;
                    const active = isMining && intensityPercent >= threshold * 0.65;
                    const heightPct = active
                      ? Math.min(100, 22 + intensityPercent * (0.65 + (idx % 4) * 0.14))
                      : 14;
                    const barColor =
                      fanDb >= 750
                        ? 'bg-rose-500'
                        : fanDb >= 420
                          ? 'bg-amber-400'
                          : 'bg-emerald-400';

                    return (
                      <div
                        key={idx}
                        className={`flex-1 rounded-sm transition-all duration-100 ${
                          active ? barColor : 'bg-white/10'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => void toggleMining()}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-extrabold uppercase tracking-wide transition-colors min-h-[48px] ${
                    isMining
                      ? 'bg-rose-500 text-white hover:bg-rose-400'
                      : 'bg-emerald-400 text-[#0B1912] hover:bg-emerald-300'
                  }`}
                >
                  {isMining ? (
                    <>
                      <Square className="h-4 w-4 fill-current" />
                      Stop Mining
                    </>
                  ) : (
                    <>
                      <Pickaxe className="h-4 w-4" />
                      Mine MelkerMoney
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setWithdrawAmount(liveBalanceUsd.toFixed(2));
                    setWithdrawStage('form');
                    setWithdrawError(null);
                    setTab('withdraw');
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300/60 bg-amber-400 px-4 py-3.5 text-sm font-extrabold text-[#140821] uppercase tracking-wide hover:bg-amber-300 transition-colors min-h-[48px]"
                >
                  <Building2 className="h-4 w-4" />
                  Withdraw to Bank
                </button>
              </div>

              {isMining && (
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-bold text-purple-100 hover:bg-white/10 transition-colors"
                >
                  <Fan className="h-4 w-4 animate-spin text-amber-300" />
                  Leave Mining Running in Background
                </button>
              )}
            </div>
          ) : (
            /* Absurd Withdraw to Bank Flow */
            <div className="mt-6 space-y-4">
              {withdrawStage === 'form' && (
                <form onSubmit={handleRequestCode} className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="withdraw-bank"
                        className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-1"
                      >
                        Destination Bank
                      </label>
                      <select
                        id="withdraw-bank"
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-[#10071B] px-3 py-2.5 text-sm text-white"
                      >
                        <option>Swedbank (Yacht Division)</option>
                        <option>Nordea (Cayman Branch)</option>
                        <option>Handelsbanken (Orbital Desk)</option>
                        <option>MelkerBanken AB</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="withdraw-amount"
                        className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-1"
                      >
                        Amount (USD)
                      </label>
                      <input
                        id="withdraw-amount"
                        type="number"
                        step="0.01"
                        min="0.01"
                        max={liveBalanceUsd}
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-[#10071B] px-3 py-2.5 text-sm font-mono text-emerald-400"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="yacht-name"
                        className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-1"
                      >
                        Mother&apos;s Maiden Yacht Name
                      </label>
                      <input
                        id="yacht-name"
                        type="text"
                        required
                        value={yachtName}
                        onChange={(e) => setYachtName(e.target.value)}
                        placeholder="S/S Skattefusk"
                        className="w-full rounded-lg border border-white/15 bg-[#10071B] px-3 py-2.5 text-sm text-white placeholder:text-purple-300/40"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="brownie-reserves"
                        className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-1"
                      >
                        Kitchen Brownie Reserves
                      </label>
                      <input
                        id="brownie-reserves"
                        type="number"
                        min="1"
                        value={brownieCount}
                        onChange={(e) => setBrownieCount(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-[#10071B] px-3 py-2.5 text-sm font-mono text-white"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#10071B] p-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-300 uppercase">
                        Billionaire Emotional Readiness
                      </span>
                      <span className="font-mono text-emerald-400 tabular-nums">
                        {delusionLevel}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={1000}
                      value={delusionLevel}
                      onChange={(e) => setDelusionLevel(Number(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#10071B] p-4 space-y-2.5 text-xs text-purple-100/85">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hasHelicopter}
                        onChange={(e) => setHasHelicopter(e.target.checked)}
                        className="mt-0.5 accent-amber-400"
                      />
                      <span>
                        I solemnly swear I own at least 0.5 helicopters or a dangerously fast
                        electric scooter.
                      </span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notAccountant}
                        onChange={(e) => setNotAccountant(e.target.checked)}
                        className="mt-0.5 accent-amber-400"
                      />
                      <span>
                        I confirm I am NOT an accountant, Skatteverket auditor, or responsible
                        adult.
                      </span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={acceptLaughing}
                        onChange={(e) => setAcceptLaughing(e.target.checked)}
                        className="mt-0.5 accent-amber-400"
                      />
                      <span>
                        I accept full responsibility if my bank laughs at a ${withdrawAmount}{' '}
                        transfer from MelkerMoney.
                      </span>
                    </label>
                  </div>

                  {withdrawError && (
                    <div className="rounded-lg border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
                      {withdrawError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-extrabold text-[#140821] uppercase hover:bg-amber-300 transition-colors min-h-[46px]"
                  >
                    Send 2FA Code to My iPhone
                  </button>
                </form>
              )}

              {withdrawStage === 'sending' && (
                <div className="py-12 text-center space-y-3">
                  <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-amber-300 border-t-transparent" />
                  <p className="text-sm font-semibold text-amber-200">
                    Contacting {bankName} &amp; dispatching iOS Push Notification...
                  </p>
                </div>
              )}

              {withdrawStage === 'code' && (
                <form onSubmit={handleVerifyBankCode} className="space-y-4">
                  <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/30 p-4 text-xs text-emerald-200 leading-relaxed">
                    A push notification just arrived at the top of your screen. Enter the 6-digit
                    code below to authorize your ${Number(withdrawAmount).toFixed(2)} payout.
                  </div>

                  <div>
                    <label
                      htmlFor="bank-2fa-code"
                      className="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5"
                    >
                      Ange koden från din Bank
                    </label>
                    <input
                      id="bank-2fa-code"
                      type="text"
                      inputMode="numeric"
                      maxLength={7}
                      required
                      value={enteredCode}
                      onChange={(e) => setEnteredCode(e.target.value)}
                      placeholder="123456"
                      className="w-full rounded-xl border border-amber-300/50 bg-[#10071B] px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.25em] text-white"
                    />
                  </div>

                  {withdrawError && (
                    <div className="rounded-lg border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
                      {withdrawError}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIosNotifVisible(true);
                        fanAudio.playIosPingSound();
                      }}
                      className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-bold text-purple-100 hover:bg-white/10"
                    >
                      Resend iPhone Ping
                    </button>
                    <button
                      type="submit"
                      className="flex-1 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-extrabold text-[#0B1912] uppercase hover:bg-emerald-300 transition-colors"
                    >
                      Confirm Bank Withdrawal
                    </button>
                  </div>
                </form>
              )}

              {withdrawStage === 'done' && (
                <div className="rounded-xl border border-amber-300/35 bg-[#10071B] p-6 text-center space-y-4">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-amber-300" />
                  <h3 className="font-display text-2xl text-white uppercase">
                    Status: Pending Since 2004
                  </h3>
                  <p className="text-xs text-purple-100/80 leading-relaxed">
                    Your ${Number(withdrawAmount).toFixed(2)} transfer to {bankName} (Yacht:{' '}
                    <span className="text-amber-300">{yachtName}</span>) has been queued behind
                    49,000 pigeons. Your vault balance remains untouched.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('vault')}
                    className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-extrabold text-[#140821] uppercase hover:bg-amber-300"
                  >
                    Return to Portfolio
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
