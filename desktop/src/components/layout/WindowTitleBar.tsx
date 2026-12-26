// [layout] Frameless Electron-ready window title bar with top-left PatterSync brand mark

import { memo } from 'react';
import { windowClose, windowMaximize, windowMinimize } from '../../lib/bridge';
import { BrandLogo, IconButton } from '../ui';

interface WindowTitleBarProps {
  onNavigateHome?: () => void;
}

/**
 * Top frameless window title bar supporting Electron drag regions, brand logo, and no-drag controls.
 */
export const WindowTitleBar = memo(function WindowTitleBar({
  onNavigateHome,
}: WindowTitleBarProps) {
  return (
    <header className="app-drag-region fixed top-0 left-0 right-0 z-30 h-20 2xl:h-[88px] flex items-center justify-between px-4 sm:px-gutter-lg 2xl:px-8 pointer-events-auto">
      {onNavigateHome ? (
        <button
          type="button"
          onClick={onNavigateHome}
          aria-label="PatterSync Home"
          className="app-no-drag inline-flex items-center px-2 py-1.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary text-left"
        >
          <BrandLogo size="lg" />
        </button>
      ) : (
        <div className="inline-flex items-center px-2 py-1.5 min-w-0">
          <BrandLogo size="lg" />
        </div>
      )}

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
