import { m } from 'framer-motion';
import { memo } from 'react';
import {
  DESKTOP_NAV_ITEMS,
  formatPairingCode,
  type AppRoute,
} from '../../data/desktopConfig';
import { GlassCard, IconButton, MaterialIcon } from '../ui';

interface SidebarProps {
  activeRoute: AppRoute;
  sessionId: string;
  historyCount: number;
  isSocketConnected?: boolean;
  isMobileConnected?: boolean;
  isMobileActive?: boolean;
  userName?: string;
  userEmail?: string;
  onNavigate: (route: AppRoute) => void;
  onOpenPairing?: () => void;
}

export const Sidebar = memo(function Sidebar({
  activeRoute,
  sessionId,
  historyCount,
  isSocketConnected = false,
  isMobileConnected = false,
  isMobileActive = false,
  userName,
  userEmail,
  onNavigate,
  onOpenPairing,
}: SidebarProps) {
  const statusText = !isSocketConnected
    ? 'Disconnected'
    : isMobileActive
      ? 'Listening...'
      : isMobileConnected
        ? 'Mobile Connected'
        : 'Waiting for Mobile';

  const dotClass =
    isMobileActive
      ? 'bg-emerald emerald-glow animate-pulse'
      : isMobileConnected
        ? 'bg-emerald emerald-glow'
        : isSocketConnected
          ? 'bg-primary animate-pulse'
          : 'bg-outline';

  return (
    <GlassCard
      as="aside"
      variant="tier-1"
      aria-label="Sidebar navigation"
      className="relative z-20 w-full sm:w-[68px] lg:w-[224px] xl:w-[248px] 2xl:w-[272px] 3xl:w-[296px] sm:h-full min-h-0 shrink-0 overflow-hidden rounded-xl p-1.5 sm:p-2.5 lg:p-3.5 xl:p-4 2xl:p-5 [@media(max-height:600px)]:sm:p-2 flex flex-row sm:flex-col items-center sm:items-stretch justify-between gap-2 transition-[width] duration-state-change"
    >
      <div className="flex-1 sm:flex-initial min-w-0">
        <nav
          aria-label="Workspace"
          className="flex flex-row sm:flex-col items-center sm:items-stretch justify-around sm:justify-start gap-1 sm:gap-1.5 [@media(max-height:600px)]:sm:gap-1 2xl:gap-2"
        >
          {DESKTOP_NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
                className={`relative flex-1 sm:flex-initial flex items-center justify-center lg:justify-between gap-1.5 lg:gap-gutter-sm px-2.5 py-2 sm:py-2.5 [@media(max-height:600px)]:sm:py-1.5 lg:px-3.5 xl:px-gutter-md 2xl:py-3 rounded-md transition-colors duration-state-change text-left ${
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
                <span className="relative z-10 inline-flex items-center gap-2 lg:gap-3 min-w-0">
                  <MaterialIcon name={item.icon} className="text-[20px] 2xl:text-[22px] shrink-0" />
                  <span className="hidden min-[420px]:inline sm:hidden lg:inline font-body text-label-sm lg:text-label-lg 2xl:text-[15px] truncate">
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

      <div className="flex sm:flex-col items-center sm:items-stretch gap-2 [@media(max-height:600px)]:sm:gap-1.5 shrink-0">
        <GlassCard
          variant="tier-3"
          className="rounded-md p-1.5 sm:p-2 lg:p-3 [@media(max-height:600px)]:sm:p-1.5 2xl:p-3.5 flex flex-row items-center justify-between gap-2"
        >
          <button
            type="button"
            onClick={onOpenPairing}
            className="hidden lg:flex flex-col min-w-0 text-left focus-visible:outline-none"
          >
            <div className="inline-flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${dotClass}`}
                aria-hidden="true"
              />
              <span className="font-body font-semibold text-label-sm 2xl:text-[13px] text-on-surface truncate">
                {statusText}
              </span>
            </div>
            <span className="font-mono text-[11px] 2xl:text-xs text-on-surface-variant pl-3.5 tabular-nums [@media(max-height:520px)]:hidden">
              CODE {formatPairingCode(sessionId)}
            </span>
          </button>

          <IconButton
            icon="qr_code_2"
            size="xs"
            ariaLabel="Pair Android device"
            title="Show pairing QR and code"
            onClick={() => onOpenPairing?.()}
          />
        </GlassCard>

        <div className="hidden sm:flex items-center justify-center lg:justify-start gap-gutter-sm px-1 lg:px-2 py-0.5 lg:py-1 [@media(max-height:460px)]:hidden">
          <div className="w-8 h-8 [@media(max-height:600px)]:w-7 [@media(max-height:600px)]:h-7 2xl:w-9 2xl:h-9 rounded-full glass-tier-3 text-primary inline-flex items-center justify-center shrink-0">
            <span className="font-body font-semibold text-label-sm">
              {(userName?.trim()[0] || userEmail?.trim()[0] || 'P').toUpperCase()}
            </span>
          </div>
          <div className="hidden lg:flex flex-col min-w-0 leading-tight">
            <span className="font-body font-semibold text-label-sm 2xl:text-[13px] text-on-surface truncate">
              {userName || 'PatterSync User'}
            </span>
            <span className="font-body text-[11px] text-on-surface-variant truncate [@media(max-height:560px)]:hidden">
              {userEmail || 'Synced Account'}
            </span>
          </div>
        </div>
      </div>
    </GlassCard>
  );
});
