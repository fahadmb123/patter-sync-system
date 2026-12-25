import { windowClose, windowMinimize } from '../lib/bridge';

export function WindowTitleBar() {
  return (
    <header className="app-drag-region fixed top-0 left-0 right-0 z-30 h-10 flex items-center justify-end px-gutter-md pointer-events-auto">
      <div className="app-no-drag inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={windowMinimize}
          aria-label="Minimize window"
          className="app-no-drag inline-flex items-center justify-center w-7 h-7 rounded-full glass-tier-3 text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
            remove
          </span>
        </button>
        <button
          type="button"
          onClick={windowClose}
          aria-label="Close window"
          className="app-no-drag inline-flex items-center justify-center w-7 h-7 rounded-full glass-tier-3 text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
            close
          </span>
        </button>
      </div>
    </header>
  );
}
