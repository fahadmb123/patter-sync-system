import { AnimatePresence, motion } from 'framer-motion';
import { type PairingState } from '../lib/bridge';
import type { SyncMode } from '../lib/mockData';
import type { MobileTab } from './BottomDock';

interface MobileSidebarProps {
  open: boolean;
  activeTab: MobileTab;
  pairing: PairingState;
  syncMode: SyncMode;
  autoSend: boolean;
  onClose: () => void;
  onNavigate: (tab: MobileTab) => void;
  onSyncModeChange: (mode: SyncMode) => void;
  onAutoSendChange: (enabled: boolean) => void;
}

const SIDEBAR_NAV: { tab: MobileTab; label: string; icon: string }[] = [
  { tab: 'speak', label: 'Speak', icon: 'mic' },
  { tab: 'history', label: 'History', icon: 'schedule' },
  { tab: 'pair', label: 'Pair Desktop', icon: 'qr_code_2' },
];

export function MobileSidebar({
  open,
  activeTab,
  pairing,
  syncMode,
  autoSend,
  onClose,
  onNavigate,
  onSyncModeChange,
  onAutoSendChange,
}: MobileSidebarProps) {
  function handleNavClick(tab: MobileTab) {
    onNavigate(tab);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="PatterSync mobile menu and sync settings"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-40 flex justify-end bg-secondary/25 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            className="h-full w-[min(86vw,340px)] p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-full w-full rounded-[28px] glass-tier-1 p-4 flex flex-col justify-between gap-5 overflow-y-auto">
              <div className="flex flex-col gap-5">
                {/* Top Brand + Close */}
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-full btn-sapphire bg-primary text-on-primary">
                      <svg
                        className="w-4 h-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M2 12h3l2.5-6 4 12 3.5-8 2.5 2H22" />
                      </svg>
                    </span>
                    <span className="font-headline font-extrabold text-title-md text-on-surface tracking-[-0.02em]">
                      PatterSync
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close sidebar"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full glass-tier-3 text-on-surface hover:text-primary transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>

                {/* Navigation Links */}
                <nav aria-label="Sidebar navigation" className="flex flex-col gap-1.5">
                  {SIDEBAR_NAV.map((item) => {
                    const active = activeTab === item.tab;
                    return (
                      <button
                        key={item.tab}
                        type="button"
                        onClick={() => handleNavClick(item.tab)}
                        aria-current={active ? 'page' : undefined}
                        className={`min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-body font-bold text-label-lg text-left transition-colors duration-state-change ${
                          active
                            ? 'bg-surface/80 text-primary border border-surface/90 shadow-sm'
                            : 'text-on-surface-variant hover:bg-surface/45 hover:text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>

                {/* Sync Output Preferences */}
                <section className="rounded-2xl glass-tier-2 p-3.5 flex flex-col gap-3.5">
                  <div className="flex flex-col gap-2">
                    <span className="font-headline font-extrabold text-label-lg text-on-surface">
                      Sync Output Mode
                    </span>
                    <div
                      role="group"
                      aria-label="Sync mode"
                      className="grid grid-cols-2 p-1 rounded-full glass-tier-3 gap-1"
                    >
                      <button
                        type="button"
                        onClick={() => onSyncModeChange('unicode')}
                        className={`min-h-[36px] px-2.5 py-1.5 rounded-full font-body font-bold text-label-sm transition-colors duration-state-change ${
                          syncMode === 'unicode'
                            ? 'btn-sapphire bg-primary text-on-primary'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        Unicode
                      </button>
                      <button
                        type="button"
                        onClick={() => onSyncModeChange('karthika')}
                        className={`min-h-[36px] px-2.5 py-1.5 rounded-full font-body font-bold text-label-sm transition-colors duration-state-change ${
                          syncMode === 'karthika'
                            ? 'btn-sapphire bg-primary text-on-primary'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        ML-TT
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-surface/70">
                    <div className="flex flex-col">
                      <span className="font-body font-bold text-label-lg text-on-surface">
                        Auto-send
                      </span>
                      <span className="font-body font-medium text-label-sm text-on-surface-variant">
                        Relay on mic stop
                      </span>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={autoSend}
                      aria-label="Auto-send on Stop"
                      onClick={() => onAutoSendChange(!autoSend)}
                      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-state-change ${
                        autoSend ? 'bg-primary' : 'bg-outline'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-surface shadow-sm transition-transform duration-state-change ${
                          autoSend ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </section>
              </div>

              {/* Bottom Desktop Connection Card */}
              <div className="rounded-2xl glass-tier-3 p-3.5 flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      pairing.connected ? 'bg-emerald emerald-glow' : 'bg-outline'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="flex flex-col">
                    <span className="font-body font-bold text-label-sm text-on-surface">
                      {pairing.connected ? 'Windows Linked' : 'Not Paired'}
                    </span>
                    <span className="font-mono text-mono-sm text-on-surface-variant">
                      v1.0.0
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleNavClick('pair')}
                  className="px-3 py-1.5 rounded-full bg-surface/80 font-body font-bold text-label-sm text-primary"
                >
                  {pairing.connected ? 'Manage' : 'Pair'}
                </button>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
