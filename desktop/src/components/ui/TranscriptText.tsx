import { memo } from 'react';
import { GlassCard } from './GlassCard';

interface UnicodeTranscriptProps {
  text?: string;
  committedText?: string;
  interimText?: string;
  variant?: 'hero' | 'card';
  placeholder?: string;
}

interface KarthikaBlockProps {
  code: string;
  label?: string;
  compact?: boolean;
}

export const UnicodeTranscript = memo(function UnicodeTranscript({
  text,
  committedText,
  interimText = '',
  variant = 'card',
  placeholder,
}: UnicodeTranscriptProps) {
  const baseText = committedText !== undefined ? committedText : (text ?? '');
  const trimmedInterim = interimText.trim();
  const hasAnyText = Boolean(baseText.trim() || trimmedInterim);

  if (!hasAnyText) {
    return (
      <p className="font-body text-body-lg 2xl:text-xl text-on-surface-variant/75">
        {placeholder ?? 'Waiting for spoken Malayalam...'}
      </p>
    );
  }

  const typoClass =
    variant === 'hero'
      ? 'font-malayalam font-semibold text-[22px] sm:text-[26px] xl:text-[30px] 2xl:text-[32px] leading-[1.75] py-0.5 text-on-surface text-pretty break-words'
      : 'font-malayalam text-malayalam-card leading-[1.75] py-0.5 text-on-surface text-pretty break-words';

  return (
    <p className={typoClass}>
      <span>{baseText}</span>
      {baseText && trimmedInterim ? ' ' : null}
      {trimmedInterim ? (
        <span className="text-on-surface-variant/65 font-normal">{trimmedInterim}</span>
      ) : null}
    </p>
  );
});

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
          : 'rounded-md p-4 xl:p-5 min-h-[104px] flex flex-col justify-center gap-1.5'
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
          Empty buffer
        </span>
      )}
    </GlassCard>
  );
});
