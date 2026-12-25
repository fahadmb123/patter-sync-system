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

  if (!open) return null;

  async function handleCopy(entry: MobileTranscript) {
    const value = syncMode === 'karthika' ? entry.karthika : entry.unicode;
    await copyToClipboard(value);
    setCopiedId(entry.id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === entry.id ? null : prev));
    }, 1400);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="History and sync settings"
      className="fixed inset-0 z-40 flex items-end justify-center bg-secondary/20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] max-h-[86vh] overflow-y-auto rounded-t-2xl glass-tier-1 p-gutter-md pb-gutter-xl flex flex-col gap-gutter-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-gutter-md px-1 pt-1">
          <h2 className="font-headline text-headline-md text-on-surface">
            History &amp; Sync
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full glass-tier-3 text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <section className="rounded-xl glass-tier-2 p-gutter-md flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-0.5">
              <h3 className="font-headline text-title-md text-on-surface">
                Sync Output Mode
              </h3>
              <p className="font-body text-label-sm text-on-surface-variant">
                Unicode or legacy ML-TT Karthika
              </p>
            </div>

            <div
              role="group"
              aria-label="Sync mode"
              className="inline-flex items-center p-1 rounded-full glass-tier-3 gap-1"
            >
              <button
                type="button"
                onClick={() => onSyncModeChange('unicode')}
                className={
                  syncMode === 'unicode'
                    ? 'px-3 py-1 rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors duration-state-change'
                    : 'px-3 py-1 rounded-full text-on-surface-variant hover:text-on-surface font-body text-label-sm transition-colors duration-state-change'
                }
              >
                Unicode
              </button>
              <button
                type="button"
                onClick={() => onSyncModeChange('karthika')}
                className={
                  syncMode === 'karthika'
                    ? 'px-3 py-1 rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors duration-state-change'
                    : 'px-3 py-1 rounded-full text-on-surface-variant hover:text-on-surface font-body text-label-sm transition-colors duration-state-change'
                }
              >
                ML-TT
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-surface/60">
            <span className="font-body text-body-md text-on-surface">
              Auto-send on Stop
            </span>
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

        <section aria-label="Recent transcripts" className="flex flex-col gap-3">
          {history.map((entry) => (
            <article
              key={entry.id}
              className="w-full rounded-xl glass-tier-2 p-gutter-md flex flex-col gap-gutter-sm"
            >
              <p className="font-malayalam text-malayalam-card leading-[1.75] py-0.5 text-on-surface">
                {entry.unicode}
              </p>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                  {entry.timestamp}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(entry)}
                  className="px-gutter-md py-1.5 rounded-full glass-tier-3 text-on-surface transition-colors duration-state-change"
                >
                  <span className="font-body text-label-sm">
                    {copiedId === entry.id
                      ? 'Copied!'
                      : syncMode === 'karthika'
                        ? 'Copy ML-TT'
                        : 'Copy'}
                  </span>
                </button>
              </div>
            </article>
          ))}
        </section>

        <p className="font-body text-label-sm text-on-surface-variant text-center">
          Stored locally
        </p>
      </div>
    </div>
  );
}
