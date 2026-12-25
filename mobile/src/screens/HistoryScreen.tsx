import { useState } from 'react';
import {
  copyToClipboard,
  sendTranscriptToDesktop,
  type PairingState,
} from '../lib/bridge';
import type { MobileTranscript, SyncMode } from '../lib/mockData';

interface HistoryScreenProps {
  history: MobileTranscript[];
  syncMode: SyncMode;
  pairing: PairingState;
  onDeleteItem: (id: string) => void;
  onOpenPair: () => void;
}

export function HistoryScreen({
  history,
  syncMode,
  pairing,
  onDeleteItem,
  onOpenPair,
}: HistoryScreenProps) {
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sentId, setSentId] = useState<string | null>(null);
  const [pulling, setPulling] = useState(false);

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

  async function handleResend(entry: MobileTranscript) {
    if (!pairing.connected) {
      onOpenPair();
      return;
    }
    await sendTranscriptToDesktop(entry);
    setSentId(entry.id);
    window.setTimeout(() => {
      setSentId((prev) => (prev === entry.id ? null : prev));
    }, 1400);
  }

  function handlePullSync() {
    setPulling(true);
    window.setTimeout(() => setPulling(false), 900);
  }

  return (
    <div className="relative z-10 flex-1 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex flex-col">
          <h1 className="font-headline font-black text-headline-lg text-on-surface tracking-[-0.025em]">
            History
          </h1>
          <p className="font-body font-semibold text-label-sm text-on-surface-variant">
            {syncMode === 'karthika' ? 'ML-TT Karthika mode' : 'Malayalam Unicode mode'}
          </p>
        </div>

        <button
          type="button"
          onClick={handlePullSync}
          aria-label="Sync history with desktop"
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full glass-tier-3 font-body font-bold text-label-sm text-on-surface transition-colors duration-state-change shrink-0"
        >
          <span
            className={`material-symbols-outlined text-[18px] ${
              pulling ? 'animate-spin text-primary' : ''
            }`}
            aria-hidden="true"
          >
            sync
          </span>
          <span>{pulling ? 'Syncing' : 'Sync'}</span>
        </button>
      </div>

      {/* Search Pill */}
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

      {/* Stacked Glass History Cards */}
      <section aria-label="Saved transcripts" className="flex flex-col gap-3">
        {visibleHistory.length === 0 ? (
          <div className="rounded-2xl glass-tier-2 p-6 text-center font-body font-semibold text-body-md text-on-surface-variant">
            No transcripts found
          </div>
        ) : (
          visibleHistory.map((entry) => (
            <article
              key={entry.id}
              className="w-full rounded-2xl glass-tier-2 p-4 sm:p-5 flex flex-col gap-3"
            >
              <p className="font-malayalam text-malayalam-card leading-[1.75] py-0.5 text-on-surface">
                {entry.unicode}
              </p>

              {syncMode === 'karthika' && (
                <code className="font-mono text-mono-sm text-primary glass-tier-3 px-3 py-2 rounded-DEFAULT break-words">
                  {entry.karthika}
                </code>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-surface/70">
                <span className="font-body font-semibold text-label-sm text-on-surface-variant tabular-nums">
                  {entry.timestamp}
                </span>

                <div className="flex items-center gap-1.5 ml-auto">
                  <button
                    type="button"
                    onClick={() => onDeleteItem(entry.id)}
                    aria-label="Delete transcript"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      delete
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(entry)}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-full glass-tier-3 font-body font-bold text-label-sm text-on-surface transition-colors duration-state-change"
                  >
                    {copiedId === entry.id ? 'Copied!' : 'Copy'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleResend(entry)}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-full btn-sapphire bg-primary text-on-primary font-body font-bold text-label-sm transition-colors duration-state-change"
                  >
                    {sentId === entry.id ? 'Sent!' : 'Send'}
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </section>

      <p className="font-body font-semibold text-label-sm text-on-surface-variant text-center pt-1">
        Stored locally on your phone
      </p>
    </div>
  );
}
