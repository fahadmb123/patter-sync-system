// [layout] Frameless Electron-ready window title bar with top-left PatterSync brand mark

import { memo } from 'react';
import { windowClose, windowMaximize, windowMinimize } from '../../lib/bridge';
import { BrandLogo, MaterialIcon } from '../ui';

interface WindowTitleBarProps {
  onNavigateHome?: () => void;
}

const WINDOW_CONTROL_BUTTON_CLASS =
  'app-no-drag inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 glass-tier-3 text-on-surface-variant hover:text-on-surface hover:bg-surface/85 active:scale-95 transition-colors duration-state-change cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

/**
 * Top frameless window title bar with isolated middle drag spacer and unobstructed no-drag window controls.
 */
export const WindowTitleBar = memo(function WindowTitleBar({
  onNavigateHome,
}: WindowTitleBarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 h-16 sm:h-20 2xl:h-[88px] flex items-center pointer-events-none select-none">
      <div className="app-no-drag pointer-events-auto shrink-0 flex items-center self-stretch pl-3 sm:pl-gutter-lg 2xl:pl-8">
        {onNavigateHome ? (
          <button
            type="button"
            onClick={onNavigateHome}
            aria-label="PatterSync Home"
            className="app-no-drag inline-flex items-center px-1.5 sm:px-2 py-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary text-left"
          >
            <BrandLogo size="lg" />
          </button>
        ) : (
          <div className="inline-flex items-center px-1.5 sm:px-2 py-1 min-w-0">
            <BrandLogo size="lg" />
          </div>
        )}
      </div>

      <div aria-hidden="true" className="app-drag-region pointer-events-auto flex-1 self-stretch min-w-6 sm:min-w-8" />

      <div className="app-no-drag pointer-events-auto relative z-10 shrink-0 inline-flex items-center gap-1.5 self-stretch pl-2 pr-3 sm:pr-gutter-lg 2xl:pr-8">
        <button
          type="button"
          aria-label="Minimize window"
          title="Minimize window"
          onClick={windowMinimize}
          className={WINDOW_CONTROL_BUTTON_CLASS}
        >
          <MaterialIcon name="remove" className="text-[16px] pointer-events-none" />
        </button>
        <button
          type="button"
          aria-label="Maximize window"
          title="Maximize window"
          onClick={windowMaximize}
          className={WINDOW_CONTROL_BUTTON_CLASS}
        >
          <MaterialIcon name="crop_square" className="text-[16px] pointer-events-none" />
        </button>
        <button
          type="button"
          aria-label="Close window"
          title="Close window"
          onClick={windowClose}
          className={`${WINDOW_CONTROL_BUTTON_CLASS} hover:bg-error-container hover:text-on-error-container`}
        >
          <MaterialIcon name="close" className="text-[16px] pointer-events-none" />
        </button>
      </div>
    </header>
  );
});
