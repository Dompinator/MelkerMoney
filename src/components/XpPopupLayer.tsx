import { useEffect, useState } from 'react';
import { AlertOctagon, AlertTriangle, ShieldAlert, X } from 'lucide-react';
import { useXpPopups, type XpPopupSpec } from '../context/XpPopupContext';

function XpPopupWindow({
  popup,
  onClose,
  showCloseAll,
  onCloseAll,
}: {
  popup: XpPopupSpec;
  onClose: () => void;
  showCloseAll: boolean;
  onCloseAll: () => void;
}) {
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + 19);
      });
    }, 210);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      style={{
        transform: `translate(calc(-50% + ${popup.offsetX}px), calc(-50% + ${popup.offsetY}px))`,
      }}
      className="fixed left-1/2 top-1/2 z-50 w-[min(420px,92vw)] rounded-t-lg border-[3px] border-[#0054E3] bg-[#ECE9D8] text-[#111] shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
      role="dialog"
      aria-label={popup.headline}
    >
      {/* Windows XP Luna Blue Title Bar */}
      <div
        className="flex items-center justify-between px-2.5 py-1.5 text-white select-none rounded-t-[4px]"
        style={{
          background:
            'linear-gradient(180deg, #0997FF 0%, #0053EE 12%, #0050EE 50%, #003DD1 90%, #0036C4 100%)',
        }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="inline-block h-3.5 w-3.5 rounded-xs bg-[#FFCC00] border border-white/70 shrink-0" />
          <span className="font-sans text-xs font-bold tracking-tight truncate drop-shadow-[1px_1px_0_rgba(0,0,0,0.65)]">
            {popup.windowTitle}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close window"
          className="flex h-5 w-5 items-center justify-center rounded-[3px] border border-white/80 bg-gradient-to-b from-[#FF7B6E] to-[#D92B1B] text-white hover:brightness-110 shrink-0"
        >
          <X className="h-3.5 w-3.5 stroke-[3]" />
        </button>
      </div>

      {/* Classic XP Dialog Body */}
      <div className="p-4 space-y-3.5 font-sans">
        <div className="flex items-start gap-3">
          <div className="shrink-0 pt-0.5">
            {popup.severity === 'error' ? (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D92B1B] text-white shadow-inner">
                <AlertOctagon className="h-5 w-5" />
              </div>
            ) : popup.severity === 'security' ? (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E59400] text-white shadow-inner">
                <ShieldAlert className="h-5 w-5" />
              </div>
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5C518] text-[#111] shadow-inner">
                <AlertTriangle className="h-5 w-5" />
              </div>
            )}
          </div>

          <div className="min-w-0 space-y-1">
            <h4 className="text-sm font-extrabold text-[#990000] leading-snug">
              {popup.headline}
            </h4>
            <p className="text-xs text-[#1F1F1F] leading-relaxed">{popup.body}</p>
          </div>
        </div>

        {/* XP Segmented Green Progress Bar */}
        <div className="space-y-1 rounded-[2px] border border-[#ACA899] bg-[#F6F5F0] p-2">
          <div className="flex items-center justify-between font-mono text-[11px] text-[#333] tabular-nums">
            <span className="truncate">{popup.fileName}</span>
            <span>{progress < 100 ? `${progress}%` : 'Executing...'}</span>
          </div>
          <div className="h-4 w-full overflow-hidden rounded-[2px] border border-[#7F9DB9] bg-white p-[2px]">
            <div
              className="h-full transition-all duration-150"
              style={{
                width: `${progress}%`,
                background:
                  'repeating-linear-gradient(90deg, #38C738 0px, #38C738 8px, #ffffff 8px, #ffffff 10px)',
              }}
            />
          </div>
          <div className="text-[10px] text-[#555]">
            Publisher: Melker Wealth Solutions International (Unverified Certificate)
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          {showCloseAll && (
            <button
              type="button"
              onClick={onCloseAll}
              className="mr-auto rounded-[3px] border border-[#003C74] bg-[#ECE9D8] px-2.5 py-1 text-[11px] font-semibold text-[#111] hover:bg-white"
            >
              Close All ({showCloseAll ? 'Windows' : ''})
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-[3px] border border-[#003C74] bg-gradient-to-b from-white to-[#DFDDD2] px-4 py-1 text-xs font-bold text-[#111] shadow-[inset_0_0_0_1px_#6988C5] hover:brightness-105"
          >
            {popup.primaryButton}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[3px] border border-[#003C74] bg-gradient-to-b from-white to-[#DFDDD2] px-3.5 py-1 text-xs font-medium text-[#111] hover:brightness-105"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export function XpPopupLayer() {
  const { popups, closeXpPopup, closeAllXpPopups } = useXpPopups();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && popups.length > 0) {
        closeXpPopup(popups[popups.length - 1].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [popups, closeXpPopup]);

  if (popups.length === 0) return null;

  return (
    <>
      {popups.map((popup) => (
        <XpPopupWindow
          key={popup.id}
          popup={popup}
          onClose={() => closeXpPopup(popup.id)}
          showCloseAll={popups.length > 1}
          onCloseAll={closeAllXpPopups}
        />
      ))}
    </>
  );
}
