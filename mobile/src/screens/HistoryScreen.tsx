// [screens] Searchable local Malayalam transcript history screen reusing TranscriptCard

import { useCallback, useMemo, useState } from 'react';
import {
  ActionButton,
  GlassCard,
  MaterialIcon,
  ScreenHeader,
  TranscriptCard,
} from '../components/ui';
import { SYNC_MODE_META } from '../data/navigation';
import { useCopyFeedback, useTransientState } from '../hooks';
import {
  getTranscriptText,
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

/**
 * Displays filtered saved transcripts with clipboard copy, resend, and local deletion controls.
 */
export function HistoryScreen({
  history,
  syncMode,
  pairing,
  onDeleteItem,
  onOpenPair,
}: HistoryScreenProps) {
  const [query, setQuery] = useState('');
  const { copiedKey: copiedId, copy } = useCopyFeedback<string>();
  const { value: sentId, trigger: triggerSent } = useTransientState<string>();
  const { value: pulling, trigger: triggerPull } = useTransientState<boolean>(900);

  const visibleHistory = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return history;
    return history.filter((item) =>
      item.unicode.toLowerCase().includes(normalizedQuery),
    );
  }, [history, query]);

  const handleCopy = useCallback(
    (entry: MobileTranscript) => {
      void copy(getTranscriptText(entry, syncMode), entry.id);
    },
    [copy, syncMode],
  );

  const handleResend = useCallback(
    async (entry: MobileTranscript) => {
      if (!pairing.connected) {
        onOpenPair();
        return;
      }
      await sendTranscriptToDesktop(entry);
      triggerSent(entry.id);
    },
    [onOpenPair, pairing.connected, triggerSent],
  );

  const handlePullSync = useCallback(() => {
    triggerPull(true);
  }, [triggerPull]);

  return (
    <div className="relative z-10 flex-1 flex flex-col gap-4">
      <ScreenHeader
        title="History"
        subtitle={SYNC_MODE_META[syncMode].historySubtitle}
        rightAction={
          <ActionButton
            variant="glass"
            size="md"
            ariaLabel="Sync history with desktop"
            className="shrink-0"
            icon={
              <MaterialIcon
                name="sync"
                className={`text-[18px] ${pulling ? 'animate-spin text-primary' : ''}`}
              />
            }
            onClick={handlePullSync}
          >
            {pulling ? 'Syncing' : 'Sync'}
          </ActionButton>
        }
      />

      <label className="relative flex items-center w-full">
        <span className="sr-only">Search transcripts</span>
        <span className="absolute left-4 pointer-events-none text-on-surface-variant">
          <MaterialIcon name="search" className="text-[18px]" />
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search transcripts..."
          className="w-full min-h-[44px] pl-11 pr-4 py-2.5 rounded-full glass-tier-3 font-body font-medium text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
        />
      </label>

      <section aria-label="Saved transcripts" className="flex flex-col gap-3">
        {visibleHistory.length === 0 ? (
          <GlassCard
            variant="tier-2"
            className="rounded-2xl p-6 text-center font-body font-semibold text-body-md text-on-surface-variant"
          >
            No transcripts found
          </GlassCard>
        ) : (
          visibleHistory.map((entry) => (
            <TranscriptCard
              key={entry.id}
              entry={entry}
              syncMode={syncMode}
              statusSlot={
                <span className="font-body font-semibold text-label-sm text-on-surface-variant tabular-nums">
                  {entry.timestamp}
                </span>
              }
              copied={copiedId === entry.id}
              sent={sentId === entry.id}
              onCopy={handleCopy}
              onSend={handleResend}
              onDelete={onDeleteItem}
            />
          ))
        )}
      </section>

      <p className="font-body font-semibold text-label-sm text-on-surface-variant text-center pt-1">
        Stored locally on your phone
      </p>
    </div>
  );
}

export default HistoryScreen;
