import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { copyToClipboard } from '../lib/bridge';
import type { MobileTranscript, SyncMode } from '../lib/mockData';

interface HistorySettingsDrawerProps {
  open: boolean;
  syncMode: SyncMode;
  autoSend: boolean;
  history: MobileTranscript[];
  onClose: () => void;
  onSyncModeChange: (mode: SyncMode) => void;
  onAutoSendChange: (enabled: boolean) => void;
}

export function HistorySettingsDrawer({
  open,
  syncMode,
  autoSend,
  history,
  onClose,
  onSyncModeChange,
  onAutoSendChange,
}: HistorySettingsDrawerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();
  const visibleHistory = normalizedQuery
    ? history.filter((item) =>
        item.unicode.toLowerCase().includes(normalizedQuery),
      )
    : history;

  async function handleCopy(entry: MobileTranscript) {
    const value = syncMode === 'karthika' ? entry.karthika : entry.unicode;
    await copyToClipboard(value);
    setCopiedId(entry.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === entry.id ? null : prev));
    }, 1400);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="History and sync settings"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-40 flex items-end justify-center bg-secondary/25 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 290, damping: 32 }}
            className="w-full max-w-[430px] max-h-[88dvh] overflow-y-auto rounded-t-[28px] glass-tier-1 p-4 pb-[max(1.75rem,env(safe-area-inset-bottom))] flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Native Sheet Drag Handle */}
            <div className="flex justify-center pt-0.5">
              <span className="w-10 h-1 rounded-full bg-outline/80" aria-hidden="true" />
            </div>

            <div className="flex items-center justify-between gap-3 px-1">
              <h2 className="font-headline font-black text-headline-md text-on-surface tracking-[-0.02em]">
                History &amp; Sync
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full glass-tier-3 text-on-surface hover:text-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Sync Mode & Preferences Card */}
            <section className="rounded-2xl glass-tier-2 p-4 flex flex-col gap-3.5">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-headline font-extrabold text-title-md text-on-surface">
                    Sync Output Mode
                  </h3>
                  <span className="font-body font-semibold text-label-sm text-on-surface-variant">
                    {syncMode === 'karthika' ? 'Word 2007 Ready' : 'Standard'}
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Sync mode"
                  className="grid grid-cols-2 p-1 rounded-full glass-tier-3 gap-1"
                >
                  <button
                    type="button"
                    onClick={() => onSyncModeChange('unicode')}
                    className={`min-h-[38px] px-3 py-1.5 rounded-full font-body font-bold text-label-sm transition-colors duration-state-change ${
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
                    className={`min-h-[38px] px-3 py-1.5 rounded-full font-body font-bold text-label-sm transition-colors duration-state-change ${
                      syncMode === 'karthika'
                        ? 'btn-sapphire bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    ML-TT Karthika
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-surface/70 min-h-[44px]">
                <div className="flex flex-col">
                  <span className="font-body font-bold text-body-md text-on-surface">
                    Auto-send on Stop
                  </span>
                  <span className="font-body font-medium text-label-sm text-on-surface-variant">
                    Relay transcript when mic stops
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

            {/* Search Bar */}
            <label className="relative flex items-center w-full">
              <span className="sr-only">Search transcripts</span>
              <span
                className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-4 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search transcripts..."
                className="w-full min-h-[44px] pl-11 pr-4 py-2.5 rounded-full glass-tier-3 font-body font-medium text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </label>

            {/* Synced History Cards */}
            <section aria-label="Recent transcripts" className="flex flex-col gap-3">
              {visibleHistory.length === 0 ? (
                <div className="rounded-2xl glass-tier-2 p-5 text-center font-body font-semibold text-body-md text-on-surface-variant">
                  No matching transcripts
                </div>
              ) : (
                visibleHistory.map((entry) => (
                  <article
                    key={entry.id}
                    className="w-full rounded-2xl glass-tier-2 p-4 flex flex-col gap-3"
                  >
                    <p className="font-malayalam text-malayalam-card leading-[1.75] py-0.5 text-on-surface">
                      {entry.unicode}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-body font-semibold text-label-sm text-on-surface-variant tabular-nums">
                        {entry.timestamp}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(entry)}
                        className="min-h-[36px] px-4 py-1.5 rounded-full glass-tier-3 font-body font-bold text-label-sm text-on-surface transition-colors duration-state-change"
                      >
                        {copiedId === entry.id
                          ? 'Copied!'
                          : syncMode === 'karthika'
                            ? 'Copy ML-TT'
                            : 'Copy'}
                      </button>
                    </div>
                  </article>
                ))
              )}
            </section>

            <p className="font-body font-semibold text-label-sm text-on-surface-variant text-center pt-1">
              Stored locally on your phone
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
