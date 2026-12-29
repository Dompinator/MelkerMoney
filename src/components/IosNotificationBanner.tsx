import { MessageCircle, X } from 'lucide-react';

interface IosNotificationBannerProps {
  visible: boolean;
  code: string;
  bankName: string;
  onUseCode: (code: string) => void;
  onDismiss: () => void;
}

export function IosNotificationBanner({
  visible,
  code,
  bankName,
  onUseCode,
  onDismiss,
}: IosNotificationBannerProps) {
  if (!visible || !code) return null;

  const formattedCode = `${code.slice(0, 3)} ${code.slice(3)}`;

  return (
    <div
      role="status"
      aria-live="assertive"
      className="fixed top-3 left-1/2 z-[90] w-[min(395px,calc(100vw-20px))] animate-ios-notif"
    >
      <div
        className="rounded-[24px] border border-white/20 bg-[#1C1C1E]/92 p-3.5 text-white shadow-[0_18px_45px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
        style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif' }}
      >
        <div className="flex items-start gap-3">
          {/* Authentic iOS Green Messages Squircle Icon */}
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-gradient-to-b from-[#5BF675] to-[#26C940] shadow-inner">
            <MessageCircle className="h-5 w-5 fill-white text-white" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-wide text-white/65 uppercase">
                Messages · {bankName}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-white/55">now</span>
                <button
                  type="button"
                  onClick={onDismiss}
                  aria-label="Dismiss notification"
                  className="rounded-full p-0.5 text-white/50 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-0.5 text-[14px] font-semibold leading-snug text-white">
              Ange koden från din Bank
            </div>
            <p className="mt-0.5 text-[13px] leading-snug text-white/88">
              Din engångskod för uttag hos MelkerMoney är{' '}
              <span className="font-mono font-bold text-white tracking-wider">
                {formattedCode}
              </span>
              . Dela aldrig denna kod (speciellt inte med Skatteverket).
            </p>

            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onUseCode(code)}
                className="rounded-full bg-white/18 px-3 py-1 text-[11px] font-semibold text-white hover:bg-white/28 transition-colors"
              >
                Kopiera &amp; Fyll i {formattedCode}
              </button>
              <button
                type="button"
                onClick={onDismiss}
                className="rounded-full px-2.5 py-1 text-[11px] font-medium text-white/60 hover:text-white"
              >
                Stäng
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
