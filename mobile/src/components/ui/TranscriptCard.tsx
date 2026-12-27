import { memo, useMemo, type ReactNode } from 'react';
import type { MobileTranscript, SyncMode } from '../../lib/mockData';
import { convertUnicodeToMlttKarthika } from '../../utils/mlttKarthikaConverter';
import { ActionButton } from './ActionButton';
import { GlassCard } from './GlassCard';
import { IconButton } from './IconButton';

interface TranscriptCardProps {
  entry: MobileTranscript;
  syncMode: SyncMode;
  as?: 'article' | 'section';
  ariaLabel?: string;
  headerSlot?: ReactNode;
  statusSlot: ReactNode;
  placeholder?: string;
  isLive?: boolean;
  copied: boolean;
  sent?: boolean;
  sendLabel?: string;
  copiedLabel?: string;
  sentLabel?: string;
  sendIcon?: ReactNode;
  onCopy: (entry: MobileTranscript) => void;
  onSend: (entry: MobileTranscript) => void;
  onClear?: () => void;
  onDelete?: (id: string) => void;
}

export const TranscriptCard = memo(function TranscriptCard({
  entry,
  syncMode,
  as = 'article',
  ariaLabel,
  headerSlot,
  statusSlot,
  placeholder = 'Tap the mic and speak in Malayalam...',
  isLive = false,
  copied,
  sent = false,
  sendLabel = 'Save',
  copiedLabel = 'Copied!',
  sentLabel = 'Saved!',
  sendIcon,
  onCopy,
  onSend,
  onClear,
  onDelete,
}: TranscriptCardProps) {
  const hasText = entry.unicode.trim().length > 0;
  const karthikaText = useMemo(
    () =>
      syncMode === 'karthika' && hasText
        ? entry.karthika || convertUnicodeToMlttKarthika(entry.unicode)
        : '',
    [entry.karthika, entry.unicode, hasText, syncMode],
  );

  return (
    <GlassCard
      as={as}
      variant="tier-2"
      aria-label={ariaLabel}
      className="w-full rounded-2xl p-4 sm:p-5 flex flex-col gap-3"
    >
      {headerSlot}

      {hasText ? (
        <p
          lang="ml"
          className={`font-malayalam font-normal text-malayalam-card leading-[1.7] tracking-[0.01em] py-0.5 text-pretty break-words ${
            isLive ? 'text-on-surface/80' : 'text-on-surface'
          }`}
        >
          {entry.unicode}
        </p>
      ) : (
        <p className="font-body text-body-md leading-relaxed py-0.5 text-on-surface-variant/75">
          {placeholder}
        </p>
      )}

      {syncMode === 'karthika' && karthikaText && (
        <code className="font-mono text-mono-sm text-primary glass-tier-3 px-3 py-2 rounded-DEFAULT break-words">
          {karthikaText}
        </code>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-surface/70">
        {statusSlot}

        <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
          {onDelete && (
            <IconButton
              icon="delete"
              variant="ghost-danger"
              size="sm"
              ariaLabel="Delete transcript"
              onClick={() => onDelete(entry.id)}
            />
          )}

          {onClear && hasText && (
            <IconButton
              icon="backspace"
              variant="ghost-danger"
              size="sm"
              ariaLabel="Clear draft"
              onClick={onClear}
            />
          )}

          <ActionButton
            variant="glass"
            size="sm"
            disabled={!hasText}
            onClick={() => onCopy(entry)}
          >
            {copied ? copiedLabel : 'Copy'}
          </ActionButton>

          <ActionButton
            variant="primary"
            size="sm"
            disabled={!hasText}
            icon={sendIcon}
            onClick={() => onSend(entry)}
          >
            {sent ? sentLabel : sendLabel}
          </ActionButton>
        </div>
      </div>
    </GlassCard>
  );
});
