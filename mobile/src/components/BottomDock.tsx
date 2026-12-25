import { motion } from 'framer-motion';

export type MobileTab = 'speak' | 'pair' | 'history';

interface BottomDockProps {
  activeTab: MobileTab;
  onSelectTab: (tab: MobileTab) => void;
}

const DOCK_ITEMS: { key: MobileTab; label: string; icon: string }[] = [
  { key: 'speak', label: 'Speak', icon: 'mic' },
  { key: 'pair', label: 'Pair', icon: 'qr_code_2' },
  { key: 'history', label: 'History', icon: 'schedule' },
];

export function BottomDock({ activeTab, onSelectTab }: BottomDockProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[406px] z-30 rounded-2xl glass-tier-1-dock p-1.5 grid grid-cols-3 gap-1"
    >
      {DOCK_ITEMS.map((item) => {
        const isActive = activeTab === item.key;

        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelectTab(item.key)}
            aria-current={isActive ? 'page' : undefined}
            className={`relative min-h-[52px] flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl transition-colors duration-state-change ${
              isActive
                ? 'text-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="mobile-dock-active"
                transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                className="absolute inset-0 rounded-xl bg-surface/85 border border-surface/95 shadow-sm"
              />
            )}
            <span
              className="relative z-10 material-symbols-outlined text-[21px]"
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span className="relative z-10 font-body font-bold text-label-sm">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
