// [layout] Animated frosted-glass navigation sidebar using shared DESKTOP_NAV_ITEMS config

import { m } from 'framer-motion';
import { memo, useCallback } from 'react';
import {
  DESKTOP_NAV_ITEMS,
  formatPairingPin,
  type AppRoute,
} from '../../data/desktopConfig';
import { useTransientState } from '../../hooks';
import { BrandLogo, GlassCard, IconButton, MaterialIcon } from '../ui';

interface SidebarProps {
  activeRoute: AppRoute;
  pairingPin: string;
  historyCount: number;
  onNavigate: (route: AppRoute) => void;
  onSyncPhone?: () => void;
}

/**
 * Sticky frosted-glass sidebar with Framer Motion sliding active pill and compact rail mode.
 */
export const Sidebar = memo(function Sidebar({
  activeRoute,
  pairingPin,
  historyCount,
  onNavigate,
  onSyncPhone,
}: SidebarProps) {
  const { value: syncing, trigger: triggerSync } = useTransientState<boolean>(900);

  const handleSync = useCallback(() => {
    triggerSync(true);
    onSyncPhone?.();
  }, [onSyncPhone, triggerSync]);

  return (
    <GlassCard
      as="aside"
      variant="tier-1"
      aria-label="Sidebar navigation"
      className="sticky top-11 2xl:top-12 self-start z-20 w-[68px] lg:w-[224px] xl:w-[248px] 2xl:w-[272px] 3xl:w-[296px] shrink-0 rounded-xl p-2.5 lg:p-4 2xl:p-5 flex flex-col justify-between min-h-[calc(100vh-58px)] 2xl:min-h-[calc(100vh-72px)] transition-[width] duration-state-change"
    >
      <div className="flex flex-col gap-5 xl:gap-gutter-lg 2xl:gap-8">
        <button
          type="button"
          onClick={() => onNavigate('live')}
          className="inline-flex items-center justify-center lg:justify-start px-1 py-1 text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg text-left"
        >
          <BrandLogo className="hidden lg:inline-flex" />
          <BrandLogo collapsed className="lg:hidden" />
        </button>

        <nav aria-label="Workspace" className="flex flex-col gap-1.5 2xl:gap-2">
          {DESKTOP_NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
                className={`relative flex items-center justify-center lg:justify-between gap-gutter-sm px-2.5 lg:px-3.5 xl:px-gutter-md py-2.5 2xl:py-3 rounded-md transition-colors duration-state-change text-left ${
                  isActive
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:bg-surface/45 hover:text-on-surface'
                }`}
              >
                {isActive && (
                  <m.span
                    layoutId="desktop-sidebar-active"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-surface/[0.80] border border-surface/95 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_4px_14px_rgba(30,58,138,0.08)]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-3 min-w-0">
                  <MaterialIcon name={item.icon} className="text-[20px] 2xl:text-[22px] shrink-0" />
                  <span className="hidden lg:inline font-body text-label-lg 2xl:text-[15px] truncate">
                    {item.label}
                  </span>
                </span>
                {item.route === 'history' && historyCount > 0 && (
                  <span className="relative z-10 hidden lg:inline-flex items-center justify-center min-w-[22px] px-1.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-mono text-[11px] font-semibold tabular-nums">
                    {historyCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-3">
        <GlassCard
          variant="tier-3"
          className="rounded-md p-2 lg:p-3 2xl:p-3.5 flex flex-col lg:flex-row items-center justify-between gap-2"
        >
          <div className="hidden lg:flex flex-col min-w-0">
            <div className="inline-flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full bg-emerald emerald-glow shrink-0"
                aria-hidden="true"
              />
              <span className="font-body font-semibold text-label-sm 2xl:text-[13px] text-on-surface truncate">
                Phone Live
              </span>
            </div>
            <span className="font-mono text-[11px] 2xl:text-xs text-on-surface-variant pl-3.5 tabular-nums">
              PIN {formatPairingPin(pairingPin)}
            </span>
          </div>

          <IconButton
            icon="sync"
            size="xs"
            ariaLabel="Sync Android device"
            className={syncing ? 'animate-spin text-primary' : ''}
            onClick={handleSync}
          />
        </GlassCard>

        <div className="flex items-center justify-center lg:justify-start gap-gutter-sm px-1 lg:px-2 py-1">
          <div className="w-8 h-8 2xl:w-9 2xl:h-9 rounded-full glass-tier-3 text-primary inline-flex items-center justify-center shrink-0">
            <span className="font-body font-semibold text-label-sm">F</span>
          </div>
          <div className="hidden lg:flex flex-col min-w-0 leading-tight">
            <span className="font-body font-semibold text-label-sm 2xl:text-[13px] text-on-surface truncate">
              Fahad
            </span>
            <span className="font-body text-[11px] text-on-surface-variant truncate">
              Local Profile
            </span>
          </div>
        </div>
      </div>
    </GlassCard>
  );
});
