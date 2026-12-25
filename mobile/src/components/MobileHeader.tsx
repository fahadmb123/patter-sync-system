import { type PairingState } from '../lib/bridge';

interface MobileHeaderProps {
  pairing: PairingState;
  onOpenPair: () => void;
  onOpenSidebar: () => void;
}

export function MobileHeader({
  pairing,
  onOpenPair,
  onOpenSidebar,
}: MobileHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-2 py-1 min-w-0">
      <div className="inline-flex items-center gap-2 min-w-0">
        <span className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full btn-sapphire bg-primary text-on-primary shrink-0">
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 12h3l2.5-6 4 12 3.5-8 2.5 2H22" />
          </svg>
        </span>
        <span className="font-headline font-extrabold text-sm sm:text-title-md text-on-surface tracking-[-0.02em] truncate">
          PatterSync
        </span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenPair}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-full glass-tier-3 transition-colors duration-state-change"
        >
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              pairing.connected ? 'bg-emerald emerald-glow' : 'bg-outline'
            }`}
            aria-hidden="true"
          />
          <span className="font-body font-bold text-[11px] sm:text-label-sm text-on-surface whitespace-nowrap">
            {pairing.connected ? 'Desktop Live' : 'Pair'}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open menu sidebar"
          className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full glass-tier-3 text-on-surface hover:text-primary transition-colors duration-state-change shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            menu
          </span>
        </button>
      </div>
    </header>
  );
}
