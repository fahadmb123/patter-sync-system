import { m } from 'framer-motion';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { countWords } from '../../data/desktopConfig';
import {
  formatTranscriptTimestamp,
  type SavedTranscript,
} from '../../storage/transcriptDb';
import { convertUnicodeToMlttKarthika } from '../../utils/mlttKarthikaConverter';
import {
  ActionButton,
  GlassCard,
  IconButton,
  KarthikaBlock,
  MaterialIcon,
  UnicodeTranscript,
} from '../ui';

interface HistoryEntryCardProps {
  entry: SavedTranscript;
  showKarthika: boolean;
  copiedUnicode: boolean;
  copiedKarthika: boolean;
  compact?: boolean;
  onCopy: (key: string, text: string, encoding?: 'unicode' | 'karthika') => void;
  onLoadToLive: (entry: SavedTranscript) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

export const HistoryEntryCard = memo(function HistoryEntryCard({
  entry,
  showKarthika,
  copiedUnicode,
  copiedKarthika,
  compact = false,
  onCopy,
  onLoadToLive,
  onRename,
  onDelete,
}: HistoryEntryCardProps) {
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(entry.title);

  useEffect(() => {
    if (!editing) {
      setDraftTitle(entry.title);
    }
  }, [editing, entry.title]);

  const handleStartEdit = useCallback(() => {
    setDraftTitle(entry.title);
    setEditing(true);
  }, [entry.title]);

  const handleCancelEdit = useCallback(() => {
    setDraftTitle(entry.title);
    setEditing(false);
  }, [entry.title]);

  const handleCommitRename = useCallback(() => {
    setEditing(false);
    const trimmed = draftTitle.trim();
    if (!trimmed || trimmed === entry.title) {
      setDraftTitle(entry.title);
      return;
    }
    onRename(entry.id, trimmed);
  }, [draftTitle, entry.id, entry.title, onRename]);

  const wordCount = countWords(entry.text);
  const timestamp = formatTranscriptTimestamp(entry.createdAt);
  const karthika = useMemo(
    () => (showKarthika ? convertUnicodeToMlttKarthika(entry.text) : ''),
    [entry.text, showKarthika],
  );

  return (
    <m.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="min-w-0"
    >
      <GlassCard
        as="article"
        variant="tier-2"
        className={`w-full h-full min-w-0 rounded-xl ${
          compact ? 'p-3.5 gap-3' : 'p-4 sm:p-5 xl:p-6 gap-4'
        } flex flex-col justify-between`}
      >
        <div className={`flex flex-col ${compact ? 'gap-2.5' : 'gap-gutter-md'} min-w-0`}>
          {editing ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                handleCommitRename();
              }}
              className="flex items-center gap-1.5 min-w-0"
            >
              <input
                type="text"
                autoFocus
                maxLength={120}
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') handleCancelEdit();
                }}
                aria-label="Edit history script name"
                placeholder="Enter script name..."
                className="flex-1 min-w-0 px-3 py-1.5 rounded-full glass-tier-3 font-headline text-label-lg text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
              <IconButton
                icon="check"
                size="xs"
                ariaLabel="Save script name"
                onClick={handleCommitRename}
              />
              <IconButton
                icon="close"
                size="xs"
                ariaLabel="Cancel rename"
                onClick={handleCancelEdit}
              />
            </form>
          ) : (
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <h3 className="font-headline font-semibold text-title-md text-on-surface truncate">
                  {entry.title}
                </h3>
                <IconButton
                  icon="edit"
                  size="xs"
                  ariaLabel="Rename transcript"
                  title="Rename script"
                  onClick={handleStartEdit}
                />
              </div>
              <span className="font-mono text-[12px] text-on-surface-variant whitespace-nowrap tabular-nums shrink-0">
                {timestamp}
              </span>
            </div>
          )}

          <div className="min-w-0 break-words">
            <UnicodeTranscript text={entry.text} variant={compact ? 'subtle' : 'card'} />
          </div>

          {showKarthika && <KarthikaBlock code={karthika} unicodeText={entry.text} compact />}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-surface/75">
          <div className="flex items-center gap-2">
            <IconButton
              icon="delete"
              size="sm"
              variant="ghost-danger"
              ariaLabel="Delete transcript"
              onClick={() => onDelete(entry.id)}
            />
            <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 ml-auto">
            <ActionButton
              variant="glass"
              size={compact ? 'xs' : 'sm'}
              icon={<MaterialIcon name="open_in_new" className="text-[15px]" />}
              onClick={() => onLoadToLive(entry)}
            >
              {compact ? 'Load' : 'Load in Live'}
            </ActionButton>
            <ActionButton
              variant="glass"
              size={compact ? 'xs' : 'sm'}
              onClick={() => onCopy(`${entry.id}-unicode`, entry.text)}
            >
              {copiedUnicode ? 'Copied!' : 'Copy Unicode'}
            </ActionButton>
            <ActionButton
              variant="primary"
              size={compact ? 'xs' : 'sm'}
              onClick={() => onCopy(`${entry.id}-karthika`, entry.text, 'karthika')}
            >
              {copiedKarthika ? 'Copied!' : 'Copy ISM'}
            </ActionButton>
          </div>
        </footer>
      </GlassCard>
    </m.div>
  );
});
