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
 * Top-level desktop application frame for Electron and web preview modes.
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

      <div className="relative min-h-screen w-full pt-11 px-gutter-md pb-gutter-md flex gap-gutter-md">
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
