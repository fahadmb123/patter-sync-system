// [pages] Searchable desktop transcript history with Karthika preview, export, and load-to-live

import { useCallback, useMemo, useState } from 'react';
import {
  ActionButton,
  GlassCard,
  IconButton,
  MaterialIcon,
  SegmentedControl,
  type SegmentOption,
} from '../components/ui';
import { useCopyFeedback, useTransientState } from '../hooks';
import type { TranscriptEntry } from '../lib/mockData';

interface HistoryPageProps {
  entries: TranscriptEntry[];
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onLoadToLive: (entry: TranscriptEntry) => void;
}

type HistoryFilter = 'all' | 'with-karthika';

const HISTORY_VIEW_OPTIONS: readonly SegmentOption<HistoryFilter>[] = [
  { id: 'with-karthika', label: 'Unicode + ML-TT' },
  { id: 'all', label: 'Unicode Only' },
];

/**
 * Local-first desktop transcript archive supporting live filtering, TXT export, and dual-format copy.
 */
export function HistoryPage({
  entries,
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
    return entries.filter((item) => item.unicode.toLowerCase().includes(normalized));
  }, [entries, query]);

  const handleExportTxt = useCallback(() => {
    if (entries.length === 0) return;
    const content = entries
      .map((item) => `[${item.timestamp}]\nUnicode: ${item.unicode}\nML-TT: ${item.karthika}\n`)
      .join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pattersync-transcripts.txt';
    link.click();
    URL.revokeObjectURL(url);
  }, [entries]);

  return (
    <main className="relative z-10 flex-1 min-w-0 flex flex-col pt-1.5 sm:pt-gutter-sm pb-gutter-lg px-1 sm:px-gutter-md 2xl:px-gutter-lg">
      <div className="w-full max-w-[1160px] 2xl:max-w-[1380px] 3xl:max-w-[1560px] mx-auto flex flex-col gap-5 2xl:gap-6">
        {/* Archive Header */}
        <header className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-3">
            <h1 className="font-headline font-bold text-2xl xl:text-headline-lg 2xl:text-[36px] 2xl:leading-[42px] text-on-surface tracking-tight">
              History
            </h1>
            <span className="px-3 py-1 rounded-full glass-tier-3 font-mono text-[12px] text-on-surface-variant tabular-nums">
              {entries.length} local {entries.length === 1 ? 'entry' : 'entries'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
          </div>
        </header>

        {/* Search + Clear Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="relative flex items-center flex-1 min-w-[220px] max-w-md">
            <span className="sr-only">Search transcripts</span>
            <span className="absolute left-3.5 pointer-events-none text-on-surface-variant">
              <MaterialIcon name="search" className="text-[18px]" />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Malayalam transcripts..."
              className="w-full pl-10 pr-gutter-md py-2.5 rounded-full glass-tier-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change"
            />
          </label>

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

        {/* Saved Transcripts: Single stack on laptops, clean 2-column grid on big screens */}
        <section
          aria-label="Saved transcripts"
          className="grid grid-cols-1 2xl:grid-cols-2 gap-gutter-md 2xl:gap-6"
        >
          {visibleEntries.length === 0 ? (
            <GlassCard
              variant="tier-2"
              className="2xl:col-span-2 rounded-xl p-gutter-xl text-center flex flex-col items-center gap-2"
            >
              <MaterialIcon name="history_toggle_off" className="text-[32px] text-on-surface-variant" />
              <p className="font-headline text-title-md text-on-surface">
                {query ? 'No matching transcripts found' : 'No local history yet'}
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                Saved Malayalam phrases stay strictly on this computer.
              </p>
            </GlassCard>
          ) : (
            visibleEntries.map((entry) => {
              const unicodeKey = `${entry.id}-unicode`;
              const karthikaKey = `${entry.id}-karthika`;
              const wordCount = entry.unicode.trim() ? entry.unicode.trim().split(/\s+/).length : 0;

              return (
                <GlassCard
                  key={entry.id}
                  as="article"
                  variant="tier-2"
                  className="w-full rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md"
                >
                  <header className="flex items-start justify-between gap-gutter-md">
                    <h2 className="font-malayalam text-malayalam-card leading-[1.8] py-0.5 text-on-surface">
                      {entry.unicode}
                    </h2>
                    <span className="font-mono text-[12px] text-on-surface-variant whitespace-nowrap tabular-nums pt-1">
                      {entry.timestamp}
                    </span>
                  </header>

                  {viewMode === 'with-karthika' && (
                    <GlassCard variant="tier-3" className="rounded-DEFAULT px-3.5 py-2.5">
                      <code className="font-mono text-mono-sm text-primary break-words select-all">
                        {entry.karthika}
                      </code>
                    </GlassCard>
                  )}

                  <footer className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-surface/75">
                    <div className="flex items-center gap-2">
                      <IconButton
                        icon="delete"
                        size="sm"
                        variant="ghost-danger"
                        ariaLabel="Delete transcript"
                        onClick={() => onDeleteItem(entry.id)}
                      />
                      <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                        {wordCount} {wordCount === 1 ? 'word' : 'words'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 ml-auto">
                      <ActionButton
                        variant="glass"
                        size="sm"
                        icon={<MaterialIcon name="open_in_new" className="text-[15px]" />}
                        onClick={() => onLoadToLive(entry)}
                      >
                        Load in Live
                      </ActionButton>
                      <ActionButton
                        variant="glass"
                        size="sm"
                        onClick={() => void copy(entry.unicode, unicodeKey)}
                      >
                        {copiedKey === unicodeKey ? 'Copied!' : 'Copy Unicode'}
                      </ActionButton>
                      <ActionButton
                        variant="primary"
                        size="sm"
                        onClick={() => void copy(entry.karthika, karthikaKey)}
                      >
                        {copiedKey === karthikaKey ? 'Copied!' : 'Copy ML-TT'}
                      </ActionButton>
                    </div>
                  </footer>
                </GlassCard>
              );
            })
          )}
        </section>

        <footer className="pt-gutter-xs text-center">
          <p className="font-body text-label-sm text-on-surface-variant">
            Stored locally on this computer &bull; Zero cloud retention
          </p>
        </footer>
      </div>
    </main>
  );
}
