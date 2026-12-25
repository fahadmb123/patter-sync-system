// [ui] Shared Malayalam Unicode and Karthika glyph text renderer reused across Live and History

import { memo } from 'react';
import { GlassCard } from './GlassCard';

interface UnicodeTranscriptProps {
  text: string;
  variant?: 'hero' | 'card';
  placeholder?: string;
}

interface KarthikaBlockProps {
  code: string;
  label?: string;
  compact?: boolean;
}

/**
 * Renders high-legibility Noto Sans Malayalam Unicode text with generous line height.
 */
export const UnicodeTranscript = memo(function UnicodeTranscript({
  text,
  variant = 'card',
  placeholder,
}: UnicodeTranscriptProps) {
  if (!text) {
    return (
      <p className="font-body text-body-lg 2xl:text-xl text-on-surface-variant/75">
        {placeholder ?? 'Waiting for spoken Malayalam...'}
      </p>
    );
  }

  const typoClass =
    variant === 'hero'
      ? 'font-malayalam font-semibold text-[24px] sm:text-[28px] xl:text-[32px] 2xl:text-[38px] 3xl:text-[42px] leading-[1.8] py-1 text-on-surface text-pretty'
      : 'font-malayalam text-malayalam-card leading-[1.8] py-0.5 text-on-surface text-pretty';

  return <p className={typoClass}>{text}</p>;
});

/**
 * Renders ML-TT Karthika legacy glyph output inside a Tier 3 frosted code container.
 */
export const KarthikaBlock = memo(function KarthikaBlock({
  code,
  label,
  compact = false,
}: KarthikaBlockProps) {
  return (
    <GlassCard
      variant="tier-3"
      className={`${
        compact
          ? 'rounded-DEFAULT px-3.5 py-2.5'
          : 'rounded-md p-gutter-md 2xl:p-6 min-h-[110px] 2xl:min-h-[150px] flex flex-col justify-center gap-2'
      }`}
    >
      {label && (
        <span className="font-body text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
          {label}
        </span>
      )}
      {code ? (
        <code
          className={`font-mono ${
            compact ? 'text-mono-sm text-primary' : 'text-sm xl:text-base 2xl:text-lg text-on-surface'
          } leading-relaxed break-words select-all`}
        >
          {code}
        </code>
      ) : (
        <span className="font-mono text-mono-sm text-on-surface-variant/75">
          — Empty buffer —
        </span>
      )}
    </GlassCard>
  );
});
