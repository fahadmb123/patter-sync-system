import { AnimatePresence } from 'framer-motion';
import { useCallback, useMemo, useState } from 'react';
import { HistoryEntryCard } from '../components/history';
import {
  ActionButton,
  BrandMarkIcon,
  GlassCard,
  MaterialIcon,
  PageHeader,
  SearchInput,
  SegmentedControl,
} from '../components/ui';
import { HISTORY_VIEW_OPTIONS, type HistoryFilter } from '../data/desktopConfig';
import { useCopyFeedback, useTransientState } from '../hooks';
import {
  formatTranscriptTimestamp,
  type SavedTranscript,
} from '../storage/transcriptDb';
import {
  buildMlttKarthikaClipboardPayload,
  convertUnicodeToMlttKarthika,
} from '../utils/mlttKarthikaConverter';

interface HistoryPageProps {
  entries: SavedTranscript[];
  onRenameItem: (id: string, title: string) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onLoadToLive: (entry: SavedTranscript) => void;
}

export function HistoryPage({
  entries,
  onRenameItem,
  onDeleteItem,
  onClearAll,
  onLoadToLive,
}: HistoryPageProps) {
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<HistoryFilter>('with-karthika');
  const { copiedKey, copy } = useCopyFeedback<string>(1400);
  const { value: syncedBadge, trigger: triggerSync } = useTransientState<boolean>(1200);

  const visibleEntries = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return entries;
    return entries.filter(
      (item) =>
        item.title.toLowerCase().includes(normalized) ||
        item.text.toLowerCase().includes(normalized),
    );
  }, [entries, query]);

  const handleExportTxt = useCallback(() => {
    if (entries.length === 0) return;
    const content = entries
      .map(
        (item) =>
          `[${item.title}] (${formatTranscriptTimestamp(item.createdAt)})\nUnicode: ${item.text}\nML-TT: ${convertUnicodeToMlttKarthika(item.text)}\n`,
      )
      .join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pattersync-transcripts.txt';
    link.click();
    URL.revokeObjectURL(url);
  }, [entries]);

  const handleCopy = useCallback(
    (key: string, text: string, encoding: 'unicode' | 'karthika' = 'unicode') => {
      if (encoding === 'karthika') {
        const rich = buildMlttKarthikaClipboardPayload(text);
        void copy(rich.text, key, { html: rich.html, rtf: rich.rtf });
        return;
      }
      void copy(text, key);
    },
    [copy],
  );

  return (
    <main className="relative z-10 flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden desktop-scroll flex flex-col pt-1 sm:pt-gutter-sm pb-4 sm:pb-gutter-lg px-0.5 sm:px-2">
      <div className="w-full flex flex-col gap-4 xl:gap-5">
        <PageHeader
          title="History"
          badge={
            <span className="px-3 py-1 rounded-full glass-tier-3 font-mono text-[12px] text-on-surface-variant tabular-nums">
              {entries.length} local {entries.length === 1 ? 'entry' : 'entries'}
            </span>
          }
          actions={
            <>
              <SegmentedControl
                options={HISTORY_VIEW_OPTIONS}
                value={viewMode}
                onChange={setViewMode}
                ariaLabel="History preview format"
              />
              <ActionButton
                variant="glass"
                size="sm"
                disabled={entries.length === 0}
                icon={<MaterialIcon name="download" className="text-[16px]" />}
                onClick={handleExportTxt}
              >
                Export .txt
              </ActionButton>
              <ActionButton
                variant="glass"
                size="sm"
                icon={<MaterialIcon name="phonelink_ring" className="text-[16px]" />}
                onClick={() => triggerSync(true)}
              >
                {syncedBadge ? 'Synced' : 'Sync Phone'}
              </ActionButton>
            </>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search Malayalam transcripts..."
            className="flex-1 min-w-0 sm:min-w-[220px] max-w-full sm:max-w-md"
          />

          {entries.length > 0 && (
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
          className="grid grid-cols-1 xl:grid-cols-2 3xl:grid-cols-3 gap-gutter-md"
        >
          {visibleEntries.length === 0 ? (
            <GlassCard
              variant="tier-2"
              className="xl:col-span-2 3xl:col-span-3 rounded-xl p-gutter-xl text-center flex flex-col items-center gap-2"
            >
              {query ? (
                <MaterialIcon name="history_toggle_off" className="text-[32px] text-on-surface-variant" />
              ) : (
                <BrandMarkIcon className="w-9 h-9 mb-0.5" />
              )}
              <p className="font-headline text-title-md text-on-surface">
                {query ? 'No matching transcripts' : 'No local history yet'}
              </p>
            </GlassCard>
          ) : (
            <AnimatePresence initial={false}>
              {visibleEntries.map((entry) => (
                <HistoryEntryCard
                  key={entry.id}
                  entry={entry}
                  showKarthika={viewMode === 'with-karthika'}
                  copiedUnicode={copiedKey === `${entry.id}-unicode`}
                  copiedKarthika={copiedKey === `${entry.id}-karthika`}
                  onCopy={handleCopy}
                  onLoadToLive={onLoadToLive}
                  onRename={onRenameItem}
                  onDelete={onDeleteItem}
                />
              ))}
            </AnimatePresence>
          )}
        </section>

        <footer className="pt-gutter-xs flex items-center justify-center gap-2 text-center">
          <BrandMarkIcon className="w-4 h-4 shrink-0" />
          <p className="font-body text-label-sm text-on-surface-variant">
            Stored locally in IndexedDB &bull; Zero cloud retention
          </p>
        </footer>
      </div>
    </main>
  );
}
