import { useState } from 'react';
import { copyToClipboard } from '../lib/bridge';
import { LIVE_MOCK_TRANSCRIPT } from '../lib/mockData';

export function LiveWorkspace() {
  const [unicodeText, setUnicodeText] = useState(LIVE_MOCK_TRANSCRIPT.unicode);
  const [karthikaText, setKarthikaText] = useState(LIVE_MOCK_TRANSCRIPT.karthika);
  const [showLegacyPreview, setShowLegacyPreview] = useState(false);
  const [copiedUnicode, setCopiedUnicode] = useState(false);
  const [copiedKarthika, setCopiedKarthika] = useState(false);

  const wordCount = unicodeText.trim()
    ? unicodeText.trim().split(/\s+/).length
    : 0;

  async function handleCopyUnicode() {
    if (!unicodeText) return;
    await copyToClipboard(unicodeText);
    setCopiedUnicode(true);
    setTimeout(() => setCopiedUnicode(false), 1600);
  }

  async function handleCopyKarthika() {
    if (!karthikaText) return;
    await copyToClipboard(karthikaText);
    setCopiedKarthika(true);
    setTimeout(() => setCopiedKarthika(false), 1600);
  }

  function handleClearOrRestore() {
    if (unicodeText.trim().length > 0) {
      setUnicodeText('');
      setKarthikaText('');
    } else {
      setUnicodeText(LIVE_MOCK_TRANSCRIPT.unicode);
      setKarthikaText(LIVE_MOCK_TRANSCRIPT.karthika);
    }
  }

  return (
    <main className="relative z-10 flex-1 flex flex-col items-center justify-center gap-gutter-lg pt-gutter-sm pb-gutter-lg px-gutter-lg">
      <article className="w-full max-w-4xl min-h-[380px] xl:min-h-[460px] rounded-xl glass-tier-2 p-card-pad flex flex-col justify-between gap-gutter-xl">
        <div className="flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-headline-md text-on-surface">Live</h1>
          <div className="inline-flex items-center gap-gutter-sm px-3.5 py-1.5 rounded-full glass-tier-3">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" aria-hidden="true" />
            <span className="font-body text-label-sm text-on-surface">Listening</span>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-start justify-center py-gutter-lg">
          <p className="font-malayalam text-malayalam-hero leading-[1.75] py-1 text-on-surface text-pretty max-w-3xl min-h-[60px]">
            {unicodeText}
          </p>

          {showLegacyPreview && (
            <div className="mt-gutter-md max-w-full glass-tier-3 px-gutter-md py-gutter-sm rounded-DEFAULT flex flex-col gap-1">
              <span className="font-body text-label-sm text-on-surface-variant">
                ML-TT Karthika encoded buffer ready for Word 2007
              </span>
              {karthikaText && (
                <code className="font-mono text-mono-sm text-on-surface break-words">
                  {karthikaText}
                </code>
              )}
            </div>
          )}
        </div>
      </article>

      <div className="rounded-full glass-tier-3 p-2 flex flex-wrap items-center justify-center gap-gutter-sm">
        <button
          type="button"
          onClick={handleCopyUnicode}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full glass-tier-3 text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            content_copy
          </span>
          <span className="font-body text-label-lg">
            {copiedUnicode ? 'Copied Unicode' : 'Copy Unicode'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleCopyKarthika}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full btn-sapphire bg-primary text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            content_copy
          </span>
          <span className="font-body text-label-lg">
            {copiedKarthika ? 'Copied ML-TT' : 'Copy ML-TT Karthika'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleClearOrRestore}
          aria-label="Clear transcript"
          title="Clear"
          className="inline-flex items-center justify-center w-12 h-12 rounded-full glass-tier-3 text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            close
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowLegacyPreview((prev) => !prev)}
          aria-label="Preview ML-TT"
          aria-pressed={showLegacyPreview}
          title="Preview"
          className={`inline-flex items-center justify-center w-12 h-12 rounded-full transition-colors duration-state-change ${
            showLegacyPreview
              ? 'bg-surface/90 text-primary border border-surface shadow-sm'
              : 'glass-tier-3 text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            visibility
          </span>
        </button>
      </div>

      <p className="font-body text-label-sm text-on-surface-variant pb-gutter-xs">
        Phone Mic &nbsp;&bull;&nbsp;{' '}
        <span className="tabular-nums">
          {wordCount} {wordCount === 1 ? 'word' : 'words'}
        </span>{' '}
        &nbsp;&bull;&nbsp; Local
      </p>
    </main>
  );
}
