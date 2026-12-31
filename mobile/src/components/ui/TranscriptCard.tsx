import { memo, useMemo, type ReactNode } from 'react';
import type { MobileTranscript, SyncMode } from '../../lib/mockData';
import {
  convertUnicodeToMlttKarthika,
  MLTT_KARTHIKA_FONT_FAMILY,
} from '../../utils/mlttKarthikaConverter';
import { ActionButton } from './ActionButton';
import { GlassCard } from './GlassCard';
import { IconButton } from './IconButton';
import { MaterialIcon } from './Icons';

interface TranscriptCardProps {
  entry: MobileTranscript;
  syncMode: SyncMode;
  as?: 'article' | 'section';
  ariaLabel?: string;
  headerSlot?: ReactNode;
  titleValue?: string;
  titlePlaceholder?: string;
  onTitleChange?: (nextTitle: string) => void;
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
  titleValue = '',
  titlePlaceholder = 'Name this script (optional)...',
  onTitleChange,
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
        ? convertUnicodeToMlttKarthika(entry.unicode) || entry.karthika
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

      {onTitleChange && (
        <div className="relative flex items-center w-full">
          <MaterialIcon
            name="edit_note"
            className="text-[17px] text-on-surface-variant absolute left-3 pointer-events-none"
          />
          <input
            type="text"
            maxLength={120}
            value={titleValue}
            onChange={(e) => onTitleChange(e.target.value)}
            aria-label="Script name"
            placeholder={titlePlaceholder}
            className="w-full min-h-[38px] pl-9 pr-8 py-1.5 rounded-full glass-tier-3 font-body text-label-sm text-on-surface placeholder:text-on-surface-variant/75 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
          {titleValue && (
            <button
              type="button"
              onClick={() => onTitleChange('')}
              aria-label="Clear script name"
              className="absolute right-2 inline-flex items-center justify-center w-6 h-6 rounded-full text-on-surface-variant hover:text-primary"
            >
              <MaterialIcon name="close" className="text-[14px]" />
            </button>
          )}
        </div>
      )}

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
        <code
          className="font-karthika text-mono-sm text-primary glass-tier-3 px-3 py-2 rounded-DEFAULT break-words whitespace-pre-wrap"
          style={{ fontFamily: `'${MLTT_KARTHIKA_FONT_FAMILY}', 'JetBrains Mono', monospace` }}
        >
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
