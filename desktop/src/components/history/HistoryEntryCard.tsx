// [history] Memoized archive entry card reusing TranscriptText, ActionButton, and IconButton

import { m } from 'framer-motion';
import { memo } from 'react';
import { countWords } from '../../data/desktopConfig';
import type { TranscriptEntry } from '../../lib/mockData';
import {
  ActionButton,
  GlassCard,
  IconButton,
  KarthikaBlock,
  MaterialIcon,
  UnicodeTranscript,
} from '../ui';

interface HistoryEntryCardProps {
  entry: TranscriptEntry;
  showKarthika: boolean;
  copiedUnicode: boolean;
  copiedKarthika: boolean;
  onCopy: (key: string, text: string) => void;
  onLoadToLive: (entry: TranscriptEntry) => void;
  onDelete: (id: string) => void;
}

/**
 * Memoized card preventing unaffected rows from re-rendering when clipboard feedback toggles.
 */
export const HistoryEntryCard = memo(function HistoryEntryCard({
  entry,
  showKarthika,
  copiedUnicode,
  copiedKarthika,
  onCopy,
  onLoadToLive,
  onDelete,
}: HistoryEntryCardProps) {
  const wordCount = countWords(entry.unicode);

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
        className="w-full h-full min-w-0 rounded-xl p-4 sm:p-5 xl:p-6 flex flex-col justify-between gap-4"
      >
        <div className="flex flex-col gap-gutter-md min-w-0">
          <header className="flex items-start justify-between gap-gutter-md min-w-0">
            <div className="min-w-0 flex-1 break-words">
              <UnicodeTranscript text={entry.unicode} />
            </div>
            <span className="font-mono text-[12px] text-on-surface-variant whitespace-nowrap tabular-nums pt-1 shrink-0">
              {entry.timestamp}
            </span>
          </header>

          {showKarthika && <KarthikaBlock code={entry.karthika} compact />}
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
              onClick={() => onCopy(`${entry.id}-unicode`, entry.unicode)}
            >
              {copiedUnicode ? 'Copied!' : 'Copy Unicode'}
            </ActionButton>
            <ActionButton
              variant="primary"
              size="sm"
              onClick={() => onCopy(`${entry.id}-karthika`, entry.karthika)}
            >
              {copiedKarthika ? 'Copied!' : 'Copy ML-TT'}
            </ActionButton>
          </div>
        </footer>
      </GlassCard>
    </m.div>
  );
});
