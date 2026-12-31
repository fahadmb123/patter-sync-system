import { memo, useCallback, useMemo, useState } from 'react';
import { SavedTranscriptCard } from '../components/history';
import {
  ActionButton,
  GlassCard,
  MaterialIcon,
  ScreenHeader,
  SegmentedControl,
} from '../components/ui';
import { MOBILE_ENCODING_OPTIONS, SYNC_MODE_META } from '../data/navigation';
import { useCopyFeedback } from '../hooks';
import type { SyncMode } from '../lib/mockData';
import type { SavedTranscript } from '../storage/transcriptDb';
import { buildMlttKarthikaClipboardPayload } from '../utils/mlttKarthikaConverter';

interface HistoryScreenProps {
  history: SavedTranscript[];
  syncMode: SyncMode;
  onSyncModeChange: (mode: SyncMode) => void;
  onLoadEntry: (entry: SavedTranscript) => void;
  onRenameItem: (id: string, title: string) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

export const HistoryScreen = memo(function HistoryScreen({
  history,
  syncMode,
  onSyncModeChange,
  onLoadEntry,
  onRenameItem,
  onDeleteItem,
  onClearAll,
}: HistoryScreenProps) {
  const [query, setQuery] = useState('');
  const { copiedKey, copy } = useCopyFeedback<string>();

  const visibleHistory = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return history;
    return history.filter(
      (item) =>
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.text.toLowerCase().includes(normalizedQuery),
    );
  }, [history, query]);

  const handleCopy = useCallback(
    (key: string, text: string, encoding: 'unicode' | 'karthika' = 'unicode') => {
      if (encoding === 'karthika') {
        const rich = buildMlttKarthikaClipboardPayload(text);
        void copy(rich.text, key, { html: rich.html });
        return;
      }
      void copy(text, key);
    },
    [copy],
  );

  return (
    <div className="relative z-10 flex-1 flex flex-col gap-4">
      <ScreenHeader
        title="History"
        subtitle={SYNC_MODE_META[syncMode].historySubtitle}
        rightAction={
          <span className="px-3 py-1 rounded-full glass-tier-3 font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {history.length} saved
          </span>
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

      <div className="flex items-center justify-between gap-2">
        <div className="flex-1 max-w-[210px]">
          <SegmentedControl
            options={MOBILE_ENCODING_OPTIONS}
            value={syncMode}
            onChange={onSyncModeChange}
            ariaLabel="History copy format"
          />
        </div>

        {history.length > 0 && (
          <ActionButton
            variant="danger-hover"
            size="sm"
            icon={<MaterialIcon name="delete_sweep" className="text-[16px]" />}
            onClick={onClearAll}
          >
            Clear All
          </ActionButton>
        )}
      </div>

      <section
        aria-label="Saved transcripts"
        className="flex flex-col gap-3"
        style={{ contain: 'layout style' }}
      >
        {visibleHistory.length === 0 ? (
          <GlassCard
            variant="tier-2"
            className="rounded-2xl p-6 text-center font-body font-semibold text-body-md text-on-surface-variant"
          >
            {query ? 'No matching transcripts' : 'No saved transcripts yet'}
          </GlassCard>
        ) : (
          visibleHistory.map((entry) => (
            <SavedTranscriptCard
              key={entry.id}
              entry={entry}
              showKarthika={syncMode === 'karthika'}
              copiedUnicode={copiedKey === `${entry.id}-unicode`}
              copiedKarthika={copiedKey === `${entry.id}-karthika`}
              onCopy={handleCopy}
              onLoad={onLoadEntry}
              onRename={onRenameItem}
              onDelete={onDeleteItem}
            />
          ))
        )}
      </section>

      <p className="font-body font-semibold text-label-sm text-on-surface-variant text-center pt-1">
        Stored locally in IndexedDB
      </p>
    </div>
  );
});

export default HistoryScreen;
