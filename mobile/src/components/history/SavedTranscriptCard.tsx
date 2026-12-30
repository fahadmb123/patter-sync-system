import { memo, useMemo } from 'react';
import {
  formatTranscriptTimestamp,
  type SavedTranscript,
} from '../../storage/transcriptDb';
import { convertUnicodeToMlttKarthika } from '../../utils/mlttKarthikaConverter';
import { ActionButton, GlassCard, IconButton, MaterialIcon } from '../ui';

interface SavedTranscriptCardProps {
  entry: SavedTranscript;
  showKarthika: boolean;
  copiedUnicode: boolean;
  copiedKarthika: boolean;
  compact?: boolean;
  onCopy: (key: string, text: string) => void;
  onLoad: (entry: SavedTranscript) => void;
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
  onDelete,
}: SavedTranscriptCardProps) {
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
      <div className="flex items-start justify-between gap-2 min-w-0">
        <h3 className="font-headline font-bold text-body-md text-on-surface truncate">
          {entry.title}
        </h3>
        <span className="font-mono text-[11px] text-on-surface-variant whitespace-nowrap tabular-nums shrink-0 pt-0.5">
          {timestamp}
        </span>
      </div>

      <p
        lang="ml"
        className={`font-malayalam font-normal leading-[1.7] tracking-[0.01em] text-on-surface text-pretty break-words ${
          compact ? 'text-[16px]' : 'text-malayalam-card'
        }`}
      >
        {entry.text}
      </p>

      {showKarthika && karthika && (
        <code className="font-mono text-mono-sm text-primary glass-tier-3 px-3 py-2 rounded-DEFAULT break-words select-all">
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
            onClick={() =>
              onCopy(`${entry.id}-karthika`, convertUnicodeToMlttKarthika(entry.text))
            }
          >
            {copiedKarthika ? 'Copied!' : 'ML-TT'}
          </ActionButton>
        </div>
      </div>
    </GlassCard>
  );
});
