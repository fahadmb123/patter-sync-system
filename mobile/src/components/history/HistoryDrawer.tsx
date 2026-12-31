import { AnimatePresence, m } from 'framer-motion';
import { memo, useCallback, useMemo, useState } from 'react';
import { MOBILE_ENCODING_OPTIONS } from '../../data/navigation';
import { useCopyFeedback, useOverlayBehavior } from '../../hooks';
import type { SyncMode } from '../../lib/mockData';
import type { SavedTranscript } from '../../storage/transcriptDb';
import { buildMlttKarthikaClipboardPayload } from '../../utils/mlttKarthikaConverter';
import {
  ActionButton,
  GlassCard,
  IconButton,
  MaterialIcon,
  SegmentedControl,
} from '../ui';
import { SavedTranscriptCard } from './SavedTranscriptCard';

interface HistoryDrawerProps {
  open: boolean;
  history: SavedTranscript[];
  syncMode: SyncMode;
  onSyncModeChange: (mode: SyncMode) => void;
  onLoadEntry: (entry: SavedTranscript) => void;
  onRenameItem: (id: string, title: string) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

export const HistoryDrawer = memo(function HistoryDrawer({
  open,
  history,
  syncMode,
  onSyncModeChange,
  onLoadEntry,
  onRenameItem,
  onDeleteItem,
  onClearAll,
  onClose,
}: HistoryDrawerProps) {
  const [query, setQuery] = useState('');
  const { copiedKey, copy } = useCopyFeedback<string>();

  useOverlayBehavior(open, onClose);

  const visibleHistory = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return history;
    return history.filter(
      (item) =>
        item.title.toLowerCase().includes(normalized) ||
        item.text.toLowerCase().includes(normalized),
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

  const handleLoadAndClose = useCallback(
    (entry: SavedTranscript) => {
      onLoadEntry(entry);
      onClose();
    },
    [onClose, onLoadEntry],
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
          className="fixed inset-0 z-50 flex justify-end bg-secondary/30"
        >
          <m.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[390px] h-full p-2.5 sm:p-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-col will-change-transform"
          >
            <GlassCard
              variant="tier-1"
              className="flex-1 min-h-0 rounded-2xl p-4 flex flex-col gap-3 border border-surface/95"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-surface/70">
                <div className="flex items-center gap-2 min-w-0">
                  <MaterialIcon name="history" className="text-[20px] text-primary shrink-0" />
                  <h2 className="font-headline font-bold text-title-md text-on-surface truncate">
                    Saved History
                  </h2>
                  <span className="px-2 py-0.5 rounded-full glass-tier-3 font-mono text-[11px] text-on-surface-variant tabular-nums">
                    {history.length}
                  </span>
                </div>
                <IconButton
                  icon="close"
                  size="sm"
                  ariaLabel="Close history drawer"
                  onClick={onClose}
                />
              </div>

              <label className="relative flex items-center w-full">
                <span className="sr-only">Search saved transcripts</span>
                <span className="absolute left-3.5 pointer-events-none text-on-surface-variant">
                  <MaterialIcon name="search" className="text-[17px]" />
                </span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search transcripts..."
                  className="w-full min-h-[40px] pl-10 pr-3.5 py-2 rounded-full glass-tier-3 font-body font-medium text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </label>

              <div className="flex items-center justify-between gap-2">
                <div className="flex-1 max-w-[200px]">
                  <SegmentedControl
                    options={MOBILE_ENCODING_OPTIONS}
                    value={syncMode}
                    onChange={onSyncModeChange}
                    ariaLabel="History preview format"
                  />
                </div>
                {history.length > 0 && (
                  <ActionButton
                    variant="danger-hover"
                    size="xs"
                    icon={<MaterialIcon name="delete_sweep" className="text-[14px]" />}
                    onClick={onClearAll}
                  >
                    Clear
                  </ActionButton>
                )}
              </div>

              <div
                className="flex-1 min-h-0 overflow-y-auto pr-0.5 flex flex-col gap-2.5"
                style={{ contain: 'layout style' }}
              >
                {visibleHistory.length === 0 ? (
                  <GlassCard
                    variant="tier-2"
                    className="rounded-2xl p-6 text-center font-body font-semibold text-body-md text-on-surface-variant my-auto"
                  >
                    {query ? 'No matching transcripts' : 'No saved transcripts yet'}
                  </GlassCard>
                ) : (
                  visibleHistory.map((entry) => (
                    <SavedTranscriptCard
                      key={entry.id}
                      entry={entry}
                      compact
                      showKarthika={syncMode === 'karthika'}
                      copiedUnicode={copiedKey === `${entry.id}-unicode`}
                      copiedKarthika={copiedKey === `${entry.id}-karthika`}
                      onCopy={handleCopy}
                      onLoad={handleLoadAndClose}
                      onRename={onRenameItem}
                      onDelete={onDeleteItem}
                    />
                  ))
                )}
              </div>

              <p className="font-body text-[11px] font-semibold text-on-surface-variant text-center pt-1">
                Stored locally in IndexedDB
              </p>
            </GlassCard>
          </m.aside>
        </m.div>
      )}
    </AnimatePresence>
  );
});
