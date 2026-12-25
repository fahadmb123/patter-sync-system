// [layout] Frameless Electron-ready window title bar scaling cleanly across laptop and 4K displays

import { memo } from 'react';
import { windowClose, windowMaximize, windowMinimize } from '../../lib/bridge';
import { IconButton } from '../ui';

interface WindowTitleBarProps {
  pairingPin: string;
  onOpenSettings?: () => void;
}

/**
 * Top frameless window title bar supporting Electron drag regions and no-drag controls.
 */
export const WindowTitleBar = memo(function WindowTitleBar({
  pairingPin,
  onOpenSettings,
}: WindowTitleBarProps) {
  const formattedPin = `${pairingPin.slice(0, 3)} ${pairingPin.slice(3)}`;

  return (
    <header className="app-drag-region fixed top-0 left-0 right-0 z-30 h-11 2xl:h-12 flex items-center justify-between px-4 2xl:px-6 pointer-events-auto">
      <div className="app-no-drag inline-flex items-center gap-2.5 min-w-0">
        <span className="font-headline font-semibold text-label-sm 2xl:text-[13px] text-on-surface-variant tracking-tight hidden sm:inline">
          PatterSync Desktop
        </span>
        {onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            title="View Android pairing settings"
            className="app-no-drag inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-tier-3 font-mono text-[11px] 2xl:text-xs font-semibold text-on-surface hover:text-primary transition-colors duration-state-change"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald emerald-glow shrink-0" aria-hidden="true" />
            <span>PIN {formattedPin}</span>
          </button>
        )}
      </div>

      <div className="app-no-drag inline-flex items-center gap-1.5">
        <IconButton
          icon="remove"
          size="xs"
          ariaLabel="Minimize window"
          className="app-no-drag"
          onClick={windowMinimize}
        />
        <IconButton
          icon="crop_square"
          size="xs"
          ariaLabel="Maximize window"
          className="app-no-drag"
          onClick={windowMaximize}
        />
        <IconButton
          icon="close"
          size="xs"
          ariaLabel="Close window"
          className="app-no-drag hover:bg-error-container hover:text-on-error-container"
          onClick={windowClose}
        />
      </div>
    </header>
  );
});
