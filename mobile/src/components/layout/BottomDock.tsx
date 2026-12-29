// [layout] Fixed safe-area glassmorphism bottom navigation dock

import { m } from 'framer-motion';
import { memo } from 'react';
import { MOBILE_NAV_ITEMS, type MobileTab } from '../../data/navigation';
import { GLASS_VARIANT_CLASSES, MaterialIcon } from '../ui';

interface BottomDockProps {
  activeTab: MobileTab;
  onSelectTab: (tab: MobileTab) => void;
}

/**
 * Three-tab floating liquid-glass dock powered by shared MOBILE_NAV_ITEMS metadata.
 */
export const BottomDock = memo(function BottomDock({
  activeTab,
  onSelectTab,
}: BottomDockProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className={`fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[416px] z-30 rounded-2xl ${GLASS_VARIANT_CLASSES.dock} p-1.5 grid grid-cols-4 gap-1`}
    >
      {MOBILE_NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.tab;

        return (
          <button
            key={item.tab}
            type="button"
            onClick={() => onSelectTab(item.tab)}
            aria-current={isActive ? 'page' : undefined}
            className={`relative min-h-[52px] flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl transition-colors duration-state-change ${
              isActive
                ? 'text-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {isActive && (
              <m.span
                layoutId="mobile-dock-active"
                transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                className="absolute inset-0 rounded-xl bg-surface/85 border border-surface/95 shadow-sm"
              />
            )}
            <MaterialIcon name={item.icon} className="relative z-10 text-[21px]" />
            <span className="relative z-10 font-body font-bold text-label-sm whitespace-nowrap">
              {item.dockLabel}
            </span>
          </button>
        );
      })}
    </nav>
  );
});
