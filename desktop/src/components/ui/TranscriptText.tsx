import { memo, useCallback, useEffect, useMemo, useState, type ClipboardEvent } from 'react';
import {
  buildMlttKarthikaClipboardHtml,
  convertUnicodeToMlttKarthika,
  MLTT_AD_GLYPH_PATH,
  MLTT_AD_GLYPH_VIEWBOX,
  MLTT_KARTHIKA_FONT_FAMILY,
  splitMlttKarthikaSegments,
  type MlttSegment,
} from '../../utils/mlttKarthikaConverter';
import { GlassCard } from './GlassCard';

interface UnicodeTranscriptProps {
  text?: string;
  committedText?: string;
  interimText?: string;
  variant?: 'hero' | 'card' | 'subtle';
  placeholder?: string;
}

const BASE_MALAYALAM_CLASS =
  'font-malayalam font-normal leading-[1.7] tracking-[0.01em] text-pretty break-words';

const VARIANT_CLASSES: Record<'hero' | 'card' | 'subtle', string> = {
  hero: 'text-[22px] sm:text-[26px] xl:text-[30px] 2xl:text-[32px] py-0.5 text-on-surface',
  card: 'text-malayalam-card py-0.5 text-on-surface',
  subtle: 'text-sm text-center text-on-surface-variant/85',
};

export function useIsMlttFontAvailable(): boolean {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts) return;

    const checkFont = () => {
      try {
        setAvailable(document.fonts.check(`16px "${MLTT_KARTHIKA_FONT_FAMILY}"`));
      } catch {
        setAvailable(false);
      }
    };

    checkFont();
    let mounted = true;
    void document.fonts.ready.then(() => {
      if (mounted) checkFont();
    });

    return () => {
      mounted = false;
    };
  }, []);

  return available;
}

interface KarthikaGlyphTextProps {
  code: string;
  unicodeText?: string;
  className?: string;
  showCursor?: boolean;
  cursorActive?: boolean;
}

function renderKarthikaChunk(text: string, fontAvailable: boolean) {
  if (!fontAvailable || !text.includes('\u00AD')) {
    return text;
  }

  const parts = text.split('\u00AD');
  return parts.map((part, idx) => (
    <span key={idx}>
      {part}
      {idx < parts.length - 1 && (
        <svg
          viewBox={MLTT_AD_GLYPH_VIEWBOX}
          aria-hidden="true"
          style={{
            display: 'inline-block',
            width: '1.16em',
            height: '1em',
            verticalAlign: 'baseline',
            marginBottom: '-0.348em',
            fill: 'currentColor',
          }}
        >
          <path d={MLTT_AD_GLYPH_PATH} />
        </svg>
      )}
    </span>
  ));
}

export const KarthikaGlyphText = memo(function KarthikaGlyphText({
  code,
  unicodeText,
  className = '',
  showCursor = false,
  cursorActive = false,
}: KarthikaGlyphTextProps) {
  const fontAvailable = useIsMlttFontAvailable();

  const segments = useMemo<MlttSegment[]>(() => {
    if (unicodeText !== undefined) {
      return splitMlttKarthikaSegments(unicodeText);
    }
    return code ? [{ kind: 'karthika', text: code }] : [];
  }, [code, unicodeText]);

  const plainPayload = useMemo(
    () =>
      unicodeText !== undefined
        ? convertUnicodeToMlttKarthika(unicodeText)
        : code,
    [code, unicodeText],
  );

  const htmlPayload = useMemo(
    () =>
      unicodeText !== undefined
        ? buildMlttKarthikaClipboardHtml(unicodeText)
        : `<span style="font-family:'${MLTT_KARTHIKA_FONT_FAMILY}',monospace;font-size:14pt;">${code}</span>`,
    [code, unicodeText],
  );

  const handleManualCopy = useCallback(
    (event: ClipboardEvent<HTMLDivElement>) => {
      if (!plainPayload) return;
      event.preventDefault();
      event.clipboardData.setData('text/plain', plainPayload);
      event.clipboardData.setData('text/html', htmlPayload);
    },
    [htmlPayload, plainPayload],
  );

  return (
    <div
      onCopy={handleManualCopy}
      className={`font-karthika whitespace-pre-wrap break-words select-text ${className}`}
      style={{
        fontFamily: fontAvailable
          ? `'${MLTT_KARTHIKA_FONT_FAMILY}', 'JetBrains Mono', monospace`
          : `'JetBrains Mono', monospace`,
      }}
    >
      {segments.map((segment, index) =>
        segment.kind === 'latin' ? (
          <span key={index} className="font-body text-[0.72em] tracking-normal">
            {segment.text}
          </span>
        ) : (
          <span key={index}>{renderKarthikaChunk(segment.text, fontAvailable)}</span>
        ),
      )}
      {showCursor && (
        <span
          className={`inline-block w-[2px] h-[1.05em] ml-1 align-middle rounded-full ${
            cursorActive ? 'bg-primary animate-pulse' : 'bg-slate-300'
          }`}
          aria-hidden="true"
        />
      )}
    </div>
  );
});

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

  return (
    <p lang="ml" className={`${BASE_MALAYALAM_CLASS} ${VARIANT_CLASSES[variant]}`}>
      <span>{baseText}</span>
      {baseText && trimmedInterim ? ' ' : null}
      {trimmedInterim ? (
        <span className="font-normal text-on-surface-variant/65">{trimmedInterim}</span>
      ) : null}
    </p>
  );
});

interface KarthikaBlockProps {
  code: string;
  unicodeText?: string;
  label?: string;
  compact?: boolean;
}

export const KarthikaBlock = memo(function KarthikaBlock({
  code,
  unicodeText,
  label,
  compact = false,
}: KarthikaBlockProps) {
  const fontAvailable = useIsMlttFontAvailable();
  const hasContent = Boolean(code.trim() || unicodeText?.trim());

  return (
    <GlassCard
      variant="tier-3"
      className={`${
        compact
          ? 'rounded-DEFAULT px-3.5 py-2.5 flex flex-col gap-1'
          : 'rounded-md p-4 xl:p-5 min-h-[104px] flex flex-col justify-center gap-2'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {label && (
          <span className="font-body text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
            {label}
          </span>
        )}
        <span className="font-mono text-[10px] font-medium text-on-surface-variant/75 ml-auto">
          {fontAvailable ? 'ML-TTKarthika' : 'ISFOC Code'}
        </span>
      </div>

      {hasContent ? (
        <KarthikaGlyphText
          code={code}
          unicodeText={unicodeText}
          className={
            fontAvailable
              ? compact
                ? 'text-[20px] leading-[1.6] text-on-surface'
                : 'text-[24px] xl:text-[28px] leading-[1.65] text-on-surface'
              : compact
                ? 'text-mono-sm text-primary leading-relaxed'
                : 'text-sm xl:text-base 2xl:text-lg text-on-surface leading-relaxed'
          }
        />
      ) : (
        <span className="font-mono text-mono-sm text-on-surface-variant/75">
          Empty buffer
        </span>
      )}
    </GlassCard>
  );
});
