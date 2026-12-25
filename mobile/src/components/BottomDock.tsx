export type MobileTab = 'speak' | 'pair';

interface BottomDockProps {
  activeTab: MobileTab;
  drawerOpen: boolean;
  onSelectTab: (tab: MobileTab) => void;
  onOpenDrawer: () => void;
}

export function BottomDock({
  activeTab,
  drawerOpen,
  onSelectTab,
  onOpenDrawer,
}: BottomDockProps) {
  const isSpeak = activeTab === 'speak' && !drawerOpen;
  const isPair = activeTab === 'pair' && !drawerOpen;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[398px] z-30 rounded-2xl glass-tier-1-dock p-1.5 grid grid-cols-3 gap-gutter-xs"
    >
      <button
        type="button"
        onClick={() => onSelectTab('speak')}
        aria-current={isSpeak ? 'page' : undefined}
        className={
          isSpeak
            ? 'flex flex-col items-center justify-center gap-gutter-xs py-2 rounded-xl bg-surface/[0.80] text-primary border border-surface/90 shadow-sm transition-colors duration-state-change'
            : 'flex flex-col items-center justify-center gap-gutter-xs py-2 rounded-xl text-on-surface-variant hover:bg-surface/40 hover:text-on-surface transition-colors duration-state-change'
        }
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          mic
        </span>
        <span className="font-body text-label-sm">Speak</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('pair')}
        aria-current={isPair ? 'page' : undefined}
        className={
          isPair
            ? 'flex flex-col items-center justify-center gap-gutter-xs py-2 rounded-xl bg-surface/[0.80] text-primary border border-surface/90 shadow-sm transition-colors duration-state-change'
            : 'flex flex-col items-center justify-center gap-gutter-xs py-2 rounded-xl text-on-surface-variant hover:bg-surface/40 hover:text-on-surface transition-colors duration-state-change'
        }
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          qr_code_2
        </span>
        <span className="font-body text-label-sm">Pair</span>
      </button>

      <button
        type="button"
        onClick={onOpenDrawer}
        aria-expanded={drawerOpen}
        className={
          drawerOpen
            ? 'flex flex-col items-center justify-center gap-gutter-xs py-2 rounded-xl bg-surface/[0.80] text-primary border border-surface/90 shadow-sm transition-colors duration-state-change'
            : 'flex flex-col items-center justify-center gap-gutter-xs py-2 rounded-xl text-on-surface-variant hover:bg-surface/40 hover:text-on-surface transition-colors duration-state-change'
        }
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          tune
        </span>
        <span className="font-body text-label-sm">History</span>
      </button>
    </nav>
  );
}
