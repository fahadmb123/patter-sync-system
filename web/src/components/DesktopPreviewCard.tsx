import { useState } from 'react';

const PREVIEW_SAMPLES = [
  {
    label: 'Greeting',
    unicode: 'നമസ്കാരം, എല്ലാവർക്കും സ്വാഗതം.',
    karthika: '\\\\nk¡mchpw, FÃmhÀ¡pw kzmKXw.',
  },
  {
    label: 'Office Letter',
    unicode: 'ഔദ്യോഗിക കത്തുകൾ തയ്യാറാക്കുന്നതിനായി പരിശോധിക്കുക.',
    karthika: 'HuZy¥nI I¯pIÄ X¿mdm¡p¶Xn\\mbn ]cntim[n¡pI.',
  },
];

export function DesktopPreviewCard() {
  const [sampleIndex, setSampleIndex] = useState(0);
  const [copiedMode, setCopiedMode] = useState<'unicode' | 'karthika' | null>(null);
  const [showKarthika, setShowKarthika] = useState(false);

  const sample = PREVIEW_SAMPLES[sampleIndex];

  async function handleCopy(mode: 'unicode' | 'karthika') {
    const value = mode === 'unicode' ? sample.unicode : sample.karthika;
    try {
      await navigator.clipboard?.writeText(value);
    } catch {
      // Ignore clipboard failures in restricted previews
    }
    setCopiedMode(mode);
    setTimeout(() => setCopiedMode(null), 1500);
  }

  return (
    <section
      aria-label="PatterSync Desktop Preview"
      className="w-full max-w-5xl 2xl:max-w-6xl mt-gutter-sm sm:mt-gutter-md rounded-xl glass-tier-2 p-3 sm:p-gutter-md flex flex-col md:flex-row gap-gutter-md text-left"
    >
      <div className="w-full md:w-52 shrink-0 rounded-lg glass-tier-1 p-3.5 sm:p-gutter-md flex flex-col justify-between gap-gutter-md sm:gap-gutter-lg">
        <div className="flex flex-col gap-gutter-md sm:gap-gutter-lg">
          <div className="inline-flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full btn-sapphire bg-primary text-on-primary">
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12h3l2.5-6 4 12 3.5-8 2.5 2H22" />
              </svg>
            </span>
            <span className="font-headline font-extrabold text-label-lg text-on-surface">
              PatterSync
            </span>
          </div>

          <div className="flex md:flex-col gap-gutter-xs overflow-x-auto pb-0.5 md:pb-0">
            <button
              type="button"
              onClick={() => setSampleIndex(0)}
              className={`flex items-center gap-gutter-sm px-3 py-2 rounded-DEFAULT whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                sampleIndex === 0
                  ? 'bg-surface/[0.72] text-primary border border-surface/85'
                  : 'text-on-surface-variant hover:bg-surface/40'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                mic
              </span>
              <span className="font-body text-label-sm">Live</span>
            </button>
            <button
              type="button"
              onClick={() => setSampleIndex(1)}
              className={`flex items-center gap-gutter-sm px-3 py-2 rounded-DEFAULT whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                sampleIndex === 1
                  ? 'bg-surface/[0.72] text-primary border border-surface/85'
                  : 'text-on-surface-variant hover:bg-surface/40'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                schedule
              </span>
              <span className="font-body text-label-sm">History</span>
            </button>
            <button
              type="button"
              onClick={() => setShowKarthika((prev) => !prev)}
              className="flex items-center gap-gutter-sm px-3 py-2 rounded-DEFAULT whitespace-nowrap shrink-0 text-on-surface-variant hover:bg-surface/40 transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                tune
              </span>
              <span className="font-body text-label-sm">ML-TT Preview</span>
            </button>
          </div>
        </div>

        <div className="rounded-DEFAULT glass-tier-3 px-2.5 py-2 flex items-center gap-gutter-xs">
          <span
            className="w-2 h-2 rounded-full bg-emerald emerald-glow shrink-0"
            aria-hidden="true"
          />
          <span className="font-body text-label-sm text-on-surface">Phone Live</span>
        </div>
      </div>

      <div className="flex-1 rounded-lg glass-tier-2 p-4 sm:p-6 lg:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
        <div className="flex items-center justify-between gap-gutter-md">
          <span className="font-headline font-extrabold text-title-md text-on-surface">
            {sample.label}
          </span>
          <span className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full glass-tier-3">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
            <span className="font-body font-bold text-label-sm text-on-surface">Listening</span>
          </span>
        </div>

        <div className="py-gutter-sm flex flex-col gap-gutter-sm">
          <p className="font-malayalam text-2xl sm:text-3xl lg:text-malayalam-hero leading-[1.75] py-1 text-on-surface text-pretty">
            {sample.unicode}
          </p>

          {showKarthika && (
            <code className="font-mono text-mono-sm text-on-surface-variant glass-tier-3 px-3 py-2 rounded-DEFAULT break-words">
              {sample.karthika}
            </code>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-gutter-sm">
          <button
            type="button"
            onClick={() => handleCopy('unicode')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full glass-tier-3 text-on-surface transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              content_copy
            </span>
            <span className="font-body text-label-lg">
              {copiedMode === 'unicode' ? 'Copied Unicode' : 'Copy Unicode'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleCopy('karthika')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full btn-sapphire bg-primary text-on-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              content_copy
            </span>
            <span className="font-body text-label-lg">
              {copiedMode === 'karthika' ? 'Copied ML-TT' : 'Copy ML-TT Karthika'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
