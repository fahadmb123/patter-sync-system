import { useState } from 'react';

export type AppRoute = 'live' | 'history' | 'settings';

interface SidebarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onSyncPhone?: () => void;
}

const NAV_ITEMS: { route: AppRoute; label: string; icon: string }[] = [
  { route: 'live', label: 'Live', icon: 'mic' },
  { route: 'history', label: 'History', icon: 'schedule' },
  { route: 'settings', label: 'Settings', icon: 'tune' },
];

export function Sidebar({ activeRoute, onNavigate, onSyncPhone }: SidebarProps) {
  const [syncing, setSyncing] = useState(false);

  function handleSync() {
    setSyncing(true);
    onSyncPhone?.();
    setTimeout(() => setSyncing(false), 900);
  }

  return (
    <aside
      aria-label="Sidebar navigation"
      className="sticky top-11 self-start z-20 w-[248px] shrink-0 rounded-xl glass-tier-1 p-gutter-md flex flex-col justify-between min-h-[calc(100vh-60px)]"
    >
      <div className="flex flex-col gap-gutter-xl">
        <button
          type="button"
          onClick={() => onNavigate('live')}
          className="inline-flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full text-left"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-full btn-sapphire bg-primary text-on-primary">
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12h3l2.5-6 4 12 3.5-8 2.5 2H22" />
            </svg>
          </span>
          <span className="font-headline text-title-md text-on-surface tracking-tight">
            PatterSync
          </span>
        </button>

        <nav aria-label="Workspace" className="flex flex-col gap-gutter-xs">
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                aria-current={isActive ? 'page' : undefined}
                className={
                  isActive
                    ? 'flex items-center gap-gutter-md px-gutter-md py-3 rounded-md bg-surface/[0.65] text-primary border border-surface/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_14px_rgba(30,58,138,0.06)] transition-colors duration-state-change text-left'
                    : 'flex items-center gap-gutter-md px-gutter-md py-3 rounded-md text-on-surface-variant hover:bg-surface/40 hover:text-on-surface transition-colors duration-state-change text-left'
                }
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="font-body text-label-lg">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-gutter-md">
        <div className="rounded-md glass-tier-3 p-3 flex items-center justify-between gap-gutter-sm">
          <div className="inline-flex items-center gap-gutter-sm">
            <span
              className="w-2.5 h-2.5 rounded-full bg-emerald emerald-glow shrink-0"
              aria-hidden="true"
            />
            <span className="font-body text-label-sm text-on-surface">Phone Live</span>
          </div>
          <button
            type="button"
            onClick={handleSync}
            aria-label="Sync device"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full glass-tier-3 text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            <span
              className={`material-symbols-outlined text-[16px] ${syncing ? 'animate-spin text-primary' : ''}`}
              aria-hidden="true"
            >
              sync
            </span>
          </button>
        </div>

        <div className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs">
          <div className="w-8 h-8 rounded-full glass-tier-3 text-primary inline-flex items-center justify-center shrink-0">
            <span className="font-body text-label-sm">F</span>
          </div>
          <span className="font-body text-label-lg text-on-surface">Fahad</span>
        </div>
      </div>
    </aside>
  );
}
