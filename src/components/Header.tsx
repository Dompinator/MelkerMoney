import { User, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePortfolio } from '../context/PortfolioContext';
import { resolveMediaUrl } from '../lib/validation';

interface HeaderProps {
  onOpenProfile: () => void;
  onOpenPortfolio: () => void;
}

export function Header({ onOpenProfile, onOpenPortfolio }: HeaderProps) {
  const { user, profile, authReady, signingIn, signInWithGoogle } = useAuth();
  const { liveBalanceUsd, isMining, fanDb } = usePortfolio();

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0D0714]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="#top"
          className="font-display text-2xl tracking-wide text-amber-300 whitespace-nowrap shrink-0 hover:text-amber-200 transition-colors"
        >
          MELKERMONEY
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-purple-100/80"
        >
          <a
            href="#vault"
            className="whitespace-nowrap shrink-0 hover:text-amber-300 hover:underline underline-offset-4 transition-colors"
          >
            Vault
          </a>
          <a
            href="#ads"
            className="whitespace-nowrap shrink-0 hover:text-amber-300 hover:underline underline-offset-4 transition-colors"
          >
            Modules
          </a>
          <a
            href="#stories"
            className="whitespace-nowrap shrink-0 hover:text-amber-300 hover:underline underline-offset-4 transition-colors"
          >
            Success Stories
          </a>
          <a
            href="#post-story"
            className="whitespace-nowrap shrink-0 hover:text-amber-300 hover:underline underline-offset-4 transition-colors"
          >
            Post Story
          </a>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {!authReady ? (
            <div className="h-10 w-28 rounded-lg bg-white/10" aria-hidden="true" />
          ) : user ? (
            <>
              <button
                type="button"
                onClick={onOpenPortfolio}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-extrabold uppercase transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                  isMining
                    ? fanDb >= 700
                      ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                      : 'border-emerald-400 bg-emerald-400/15 text-emerald-300'
                    : 'border-amber-300/60 bg-amber-400 text-[#140821] hover:bg-amber-300'
                }`}
              >
                <Wallet className="h-4 w-4 shrink-0" />
                <span>Portfolio</span>
                <span className="font-mono tabular-nums">
                  ${liveBalanceUsd.toFixed(2)}
                  {isMining ? ' · Mining' : ''}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenProfile}
                aria-label="Open your profile"
                className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#1B102A] px-2.5 py-1.5 text-sm font-semibold text-[#FAF7F2] hover:border-amber-300 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                {profile?.pfpUrl ? (
                  <img
                    src={resolveMediaUrl(profile.pfpUrl)}
                    alt={profile.username}
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-md object-cover bg-purple-950"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-purple-900 text-amber-300">
                    <User className="h-4 w-4" />
                  </span>
                )}
                <span className="hidden sm:inline max-w-[110px] truncate">
                  @{profile?.username || 'member'}
                </span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={signingIn}
              className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-[#140821] hover:bg-amber-300 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {signingIn ? 'Signing In...' : 'Sign In'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
