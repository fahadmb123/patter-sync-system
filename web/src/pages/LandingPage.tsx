import { useState } from 'react';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { DesktopPreviewCard } from '../components/DesktopPreviewCard';
import { Navbar } from '../components/Navbar';

const WORKFLOW_STEPS = [
  {
    icon: 'mic',
    title: 'Speak on Android',
    detail: 'Stream live Malayalam speech directly from your phone mic.',
  },
  {
    icon: 'sync',
    title: 'Instant Relay',
    detail: 'Low-latency transcription arrives on your Windows desktop.',
  },
  {
    icon: 'content_paste',
    title: 'Unicode & ML-TT Karthika',
    detail: 'One-click copy for modern editors or Microsoft Word 2007.',
  },
];

export function LandingPage() {
  const [downloadNote, setDownloadNote] = useState<string | null>(null);

  function triggerDownloadNotice(artifact: string) {
    setDownloadNote(artifact);
    setTimeout(() => setDownloadNote(null), 2600);
  }

  return (
    <div
      id="top"
      className="relative min-h-screen w-full overflow-x-hidden flex flex-col items-center px-gutter-lg pt-gutter-md pb-section"
    >
      <AmbientBackdrop />
      <Navbar />

      <main className="relative z-10 w-full max-w-5xl pt-section flex flex-col items-center text-center gap-gutter-xl">
        <div className="flex flex-col items-center gap-gutter-md max-w-3xl">
          <h1 className="font-headline text-display-xl-mobile md:text-display-xl text-on-surface text-balance">
            Speak on Phone. Paste on Laptop.
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty">
            Real-time Android-to-Windows Malayalam speech relay with Unicode and legacy ML-TT Karthika.
          </p>
        </div>

        <div className="flex flex-col items-center gap-gutter-md">
          <div className="flex flex-wrap items-center justify-center gap-gutter-md">
            <button
              type="button"
              onClick={() => triggerDownloadNotice('PatterSync-Setup-1.0.0.exe')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-4 rounded-full btn-sapphire bg-primary text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3 5.5L10.5 4.4V11.5H3V5.5ZM11.5 4.2L21 2.8V11.5H11.5V4.2ZM3 12.5H10.5V19.6L3 18.5V12.5ZM11.5 12.5H21V21.2L11.5 19.8V12.5Z" />
              </svg>
              <span className="font-body text-label-lg">
                Download for Windows (.exe)
              </span>
            </button>

            <button
              type="button"
              onClick={() => triggerDownloadNotice('PatterSync-1.0.0.apk')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-4 rounded-full glass-tier-3 text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                android
              </span>
              <span className="font-body text-label-lg">
                Download for Android (.apk)
              </span>
            </button>
          </div>

          <p className="font-body text-label-sm text-on-surface-variant tabular-nums">
            {downloadNote
              ? `Ready soon: ${downloadNote} via GitHub Releases`
              : 'Open Source • Free • Local History • v1.0.0'}
          </p>
        </div>

        <DesktopPreviewCard />

        <section
          id="workflow"
          aria-label="How PatterSync works"
          className="w-full max-w-4xl pt-gutter-md grid grid-cols-1 md:grid-cols-3 gap-gutter-md text-left"
        >
          {WORKFLOW_STEPS.map((step) => (
            <article
              key={step.title}
              className="rounded-xl glass-tier-2 p-gutter-lg flex flex-col gap-gutter-sm"
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full glass-tier-3 text-primary">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {step.icon}
                </span>
              </span>
              <h2 className="font-headline text-title-md text-on-surface">
                {step.title}
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                {step.detail}
              </p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
