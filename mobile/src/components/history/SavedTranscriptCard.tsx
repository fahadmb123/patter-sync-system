import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  formatTranscriptTimestamp,
  type SavedTranscript,
} from '../../storage/transcriptDb';
import {
  convertUnicodeToMlttKarthika,
  MLTT_KARTHIKA_FONT_FAMILY,
} from '../../utils/mlttKarthikaConverter';
import { ActionButton, GlassCard, IconButton, MaterialIcon } from '../ui';

interface SavedTranscriptCardProps {
  entry: SavedTranscript;
  showKarthika: boolean;
  copiedUnicode: boolean;
  copiedKarthika: boolean;
  compact?: boolean;
  onCopy: (key: string, text: string, encoding?: 'unicode' | 'karthika') => void;
  onLoad: (entry: SavedTranscript) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

export const SavedTranscriptCard = memo(function SavedTranscriptCard({
  entry,
  showKarthika,
  copiedUnicode,
  copiedKarthika,
  compact = false,
  onCopy,
  onLoad,
  onRename,
  onDelete,
}: SavedTranscriptCardProps) {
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

  const timestamp = useMemo(
    () => formatTranscriptTimestamp(entry.createdAt),
    [entry.createdAt],
  );
  const karthika = useMemo(
    () => (showKarthika ? convertUnicodeToMlttKarthika(entry.text) : ''),
    [entry.text, showKarthika],
  );

  return (
    <GlassCard
      as="article"
      variant="tier-2"
      className={`history-list-item w-full rounded-2xl ${compact ? 'p-3.5 gap-2.5' : 'p-4 sm:p-5 gap-3'} flex flex-col`}
    >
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
            aria-label="Edit saved script name"
            placeholder="Enter script name..."
            className="flex-1 min-w-0 min-h-[38px] px-3 py-1.5 rounded-full glass-tier-3 font-headline text-label-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
          <IconButton
            icon="check"
            size="sm"
            ariaLabel="Save script name"
            onClick={handleCommitRename}
          />
          <IconButton
            icon="close"
            size="sm"
            ariaLabel="Cancel rename"
            onClick={handleCancelEdit}
          />
        </form>
      ) : (
        <div className="flex items-start justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1 min-w-0">
            <h3 className="font-headline font-bold text-body-md text-on-surface truncate">
              {entry.title}
            </h3>
            <IconButton
              icon="edit"
              size="sm"
              ariaLabel="Rename saved transcript"
              onClick={handleStartEdit}
            />
          </div>
          <span className="font-mono text-[11px] text-on-surface-variant whitespace-nowrap tabular-nums shrink-0 pt-1">
            {timestamp}
          </span>
        </div>
      )}

      <p
        lang="ml"
        className={`font-malayalam font-normal leading-[1.7] tracking-[0.01em] text-on-surface text-pretty break-words ${
          compact ? 'text-[16px]' : 'text-malayalam-card'
        }`}
      >
        {entry.text}
      </p>

      {showKarthika && karthika && (
        <code
          className="font-karthika text-mono-sm text-primary glass-tier-3 px-3 py-2 rounded-DEFAULT break-words whitespace-pre-wrap select-all"
          style={{ fontFamily: `'${MLTT_KARTHIKA_FONT_FAMILY}', 'JetBrains Mono', monospace` }}
        >
          {karthika}
        </code>
      )}

      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-surface/70">
        <IconButton
          icon="delete"
          variant="ghost-danger"
          size="sm"
          ariaLabel="Delete saved transcript"
          onClick={() => onDelete(entry.id)}
        />

        <div className="flex flex-wrap items-center gap-1.5 ml-auto">
          <ActionButton
            variant="glass"
            size="xs"
            icon={<MaterialIcon name="open_in_new" className="text-[14px]" />}
            onClick={() => onLoad(entry)}
          >
            Load
          </ActionButton>
          <ActionButton
            variant="glass"
            size="xs"
            onClick={() => onCopy(`${entry.id}-unicode`, entry.text)}
          >
            {copiedUnicode ? 'Copied!' : 'Unicode'}
          </ActionButton>
          <ActionButton
            variant="primary"
            size="xs"
            onClick={() => onCopy(`${entry.id}-karthika`, entry.text, 'karthika')}
          >
            {copiedKarthika ? 'Copied!' : 'ISM'}
          </ActionButton>
        </div>
      </div>
    </GlassCard>
  );
});
