import { AnimatePresence, m } from 'framer-motion';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { HISTORY_VIEW_OPTIONS, type HistoryFilter } from '../../data/desktopConfig';
import { useCopyFeedback } from '../../hooks';
import type { SavedTranscript } from '../../storage/transcriptDb';
import { buildMlttKarthikaClipboardPayload } from '../../utils/mlttKarthikaConverter';
import {
  ActionButton,
  BrandMarkIcon,
  GlassCard,
  IconButton,
  MaterialIcon,
  SearchInput,
  SegmentedControl,
} from '../ui';
import { HistoryEntryCard } from './HistoryEntryCard';

interface HistoryDrawerProps {
  open: boolean;
  entries: SavedTranscript[];
  onLoadToLive: (entry: SavedTranscript) => void;
  onRenameItem: (id: string, title: string) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

export const HistoryDrawer = memo(function HistoryDrawer({
  open,
  entries,
  onLoadToLive,
  onRenameItem,
  onDeleteItem,
  onClearAll,
  onClose,
}: HistoryDrawerProps) {
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<HistoryFilter>('with-karthika');
  const { copiedKey, copy } = useCopyFeedback<string>(1400);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, open]);

  const visibleEntries = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return entries;
    return entries.filter(
      (item) =>
        item.title.toLowerCase().includes(normalized) ||
        item.text.toLowerCase().includes(normalized),
    );
  }, [entries, query]);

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

  const handleLoadAndClose = useCallback(
    (entry: SavedTranscript) => {
      onLoadToLive(entry);
      onClose();
    },
    [onClose, onLoadToLive],
  );

  return (
    <AnimatePresence>
      {open && (
        <m.div
          role="dialog"
          aria-modal="true"
          aria-label="Saved transcript history drawer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-secondary/25 backdrop-blur-sm"
        >
          <m.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[460px] h-full p-3 sm:p-4 flex flex-col"
          >
            <GlassCard
              variant="tier-1"
              className="flex-1 min-h-0 rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 border border-surface/95"
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-surface/70">
                <div className="flex items-center gap-2 min-w-0">
                  <BrandMarkIcon className="w-5 h-5 shrink-0" />
                  <h2 className="font-headline font-bold text-title-md text-on-surface truncate">
                    Saved History
                  </h2>
                  <span className="px-2 py-0.5 rounded-full glass-tier-3 font-mono text-[11px] text-on-surface-variant tabular-nums">
                    {entries.length}
                  </span>
                </div>
                <IconButton
                  icon="close"
                  size="sm"
                  ariaLabel="Close history drawer"
                  onClick={onClose}
                />
              </div>

              <div className="flex flex-col gap-2.5">
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  placeholder="Search saved transcripts..."
                  className="w-full"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <SegmentedControl
                    options={HISTORY_VIEW_OPTIONS}
                    value={viewMode}
                    onChange={setViewMode}
                    ariaLabel="Drawer transcript format"
                  />

                  {entries.length > 0 && (
                    <ActionButton
                      variant="danger-hover"
                      size="xs"
                      icon={<MaterialIcon name="delete_sweep" className="text-[14px]" />}
                      onClick={onClearAll}
                    >
                      Clear All
                    </ActionButton>
                  )}
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto desktop-scroll pr-1 flex flex-col gap-3">
                {visibleEntries.length === 0 ? (
                  <GlassCard
                    variant="tier-2"
                    className="rounded-xl p-6 text-center flex flex-col items-center gap-2 my-auto"
                  >
                    {query ? (
                      <MaterialIcon
                        name="history_toggle_off"
                        className="text-[28px] text-on-surface-variant"
                      />
                    ) : (
                      <BrandMarkIcon className="w-8 h-8 mb-0.5" />
                    )}
                    <p className="font-headline text-title-md text-on-surface">
                      {query ? 'No matching transcripts' : 'No saved transcripts yet'}
                    </p>
                  </GlassCard>
                ) : (
                  <AnimatePresence initial={false}>
                    {visibleEntries.map((entry) => (
                      <HistoryEntryCard
                        key={entry.id}
                        entry={entry}
                        compact
                        showKarthika={viewMode === 'with-karthika'}
                        copiedUnicode={copiedKey === `${entry.id}-unicode`}
                        copiedKarthika={copiedKey === `${entry.id}-karthika`}
                        onCopy={handleCopy}
                        onLoadToLive={handleLoadAndClose}
                        onRename={onRenameItem}
                        onDelete={onDeleteItem}
                      />
                    ))}
                  </AnimatePresence>
                )}
              </div>

              <p className="font-body text-[11px] text-on-surface-variant text-center pt-1">
                Stored locally in IndexedDB &bull; Syncs on Save when paired
              </p>
            </GlassCard>
          </m.aside>
        </m.div>
      )}
    </AnimatePresence>
  );
});
