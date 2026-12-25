// [ui] Shared Malayalam Unicode + Karthika transcript card reused across Speak and History

import { memo, type ReactNode } from 'react';
import type { MobileTranscript, SyncMode } from '../../lib/mockData';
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
  copied: boolean;
  sent?: boolean;
  sendLabel?: string;
  onCopy: (entry: MobileTranscript) => void;
  onSend: (entry: MobileTranscript) => void;
  onDelete?: (id: string) => void;
}

/**
 * Memoized transcript card rendering Malayalam Unicode, optional Karthika glyph text, and actions.
 * Accepts item-level callbacks so list parents avoid allocating closures inside `.map()`.
 */
export const TranscriptCard = memo(function TranscriptCard({
  entry,
  syncMode,
  as = 'article',
  ariaLabel,
  headerSlot,
  statusSlot,
  copied,
  sent = false,
  sendLabel = 'Send',
  onCopy,
  onSend,
  onDelete,
}: TranscriptCardProps) {
  return (
    <GlassCard
      as={as}
      variant="tier-2"
      aria-label={ariaLabel}
      className="w-full rounded-2xl p-4 sm:p-5 flex flex-col gap-3"
    >
      {headerSlot}

      <p className="font-malayalam text-malayalam-card leading-[1.75] py-0.5 text-on-surface text-pretty">
        {entry.unicode}
      </p>

      {syncMode === 'karthika' && (
        <code className="font-mono text-mono-sm text-primary glass-tier-3 px-3 py-2 rounded-DEFAULT break-words">
          {entry.karthika}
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

          <ActionButton
            variant="glass"
            size="sm"
            onClick={() => onCopy(entry)}
          >
            {copied ? 'Copied!' : 'Copy'}
          </ActionButton>

          <ActionButton
            variant="primary"
            size="sm"
            onClick={() => onSend(entry)}
          >
            {sent ? 'Sent!' : sendLabel}
          </ActionButton>
        </div>
      </div>
    </GlassCard>
  );
});
