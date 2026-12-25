// [layout] Shared desktop shell wrapping ambient backdrop, frameless title bar, and sidebar

import type { ReactNode } from 'react';
import { AmbientBackdrop } from './AmbientBackdrop';
import { Sidebar, type AppRoute } from './Sidebar';
import { WindowTitleBar } from './WindowTitleBar';

interface DesktopShellProps {
  activeRoute: AppRoute;
  pairingPin: string;
  historyCount: number;
  onNavigate: (route: AppRoute) => void;
  onSyncPhone?: () => void;
  children: ReactNode;
}

/**
 * Top-level desktop application frame for laptop viewports through ultra-wide desktop displays.
 */
export function DesktopShell({
  activeRoute,
  pairingPin,
  historyCount,
  onNavigate,
  onSyncPhone,
  children,
}: DesktopShellProps) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <AmbientBackdrop />
      <WindowTitleBar
        pairingPin={pairingPin}
        onOpenSettings={() => onNavigate('settings')}
      />

      <div className="relative min-h-screen w-full pt-11 2xl:pt-12 px-3 sm:px-gutter-md 2xl:px-6 pb-3.5 sm:pb-gutter-md 2xl:pb-6 flex gap-3 sm:gap-gutter-md 2xl:gap-6">
        <Sidebar
          activeRoute={activeRoute}
          pairingPin={pairingPin}
          historyCount={historyCount}
          onNavigate={onNavigate}
          onSyncPhone={onSyncPhone}
        />
        {children}
      </div>
    </div>
  );
}
