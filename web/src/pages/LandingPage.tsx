import { useState } from 'react';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { DesktopKarthikaSection } from '../components/DesktopKarthikaSection';
import { DesktopPreviewCard } from '../components/DesktopPreviewCard';
import { MobileShowcaseSection } from '../components/MobileShowcaseSection';
import { Navbar } from '../components/Navbar';
import { ReleasesGridSection } from '../components/ReleasesGridSection';
import { WorkflowSection } from '../components/WorkflowSection';

export function LandingPage() {
  const [downloadNote, setDownloadNote] = useState<string | null>(null);

  function triggerDownloadNotice(artifact: string) {
    setDownloadNote(artifact);
    setTimeout(() => setDownloadNote(null), 2600);
  }

  return (
    <div id="top" className="relative min-h-screen w-full overflow-x-clip flex flex-col">
      <AmbientBackdrop />
      <Navbar />

      <main className="relative z-10 w-full flex flex-col items-center">
        {/* Hero Band with Top Horizontal + Vertical Architectural Grid */}
        <section className="relative w-full overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-grid-pattern mask-grid-top"
          />

          <div className="relative z-10 w-full max-w-6xl mx-auto px-gutter-lg pt-16 pb-24 flex flex-col items-center text-center gap-gutter-xl">
            <div className="inline-flex items-center gap-gutter-sm px-4 py-1.5 rounded-full glass-tier-3">
              <span className="w-2 h-2 rounded-full bg-emerald emerald-glow" aria-hidden="true" />
              <span className="font-body text-label-sm text-on-surface">
                Open Source &bull; Android-to-Windows &bull; Local-First
              </span>
            </div>

            <div className="flex flex-col items-center gap-gutter-md max-w-4xl">
              <h1 className="font-headline text-4xl sm:text-5xl md:text-display-xl tracking-tight text-on-surface text-balance">
                Speak Malayalam on Phone.{' '}
                <span className="text-gradient-brand">Paste Instantly on Windows.</span>
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
                PatterSync turns your Android phone into a live speech-to-text microphone for your Windows PC—supporting both modern Malayalam Unicode and legacy ML-TT Karthika for Word 2007.
              </p>
            </div>

            <div id="download" className="flex flex-col items-center gap-gutter-md">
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
                  ? `Preparing ${downloadNote} via GitHub Releases`
                  : 'Free Forever • Zero Cloud Lock-in • Windows & Android • v1.0.0'}
              </p>
            </div>

            {/* Top Grid Release Summary Strip */}
            <a
              href="#releases"
              className="w-full max-w-3xl rounded-2xl glass-tier-2 border border-surface/85 grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-outline/55 text-left hover:bg-surface/65 transition-colors duration-state-change"
            >
              <div className="px-gutter-lg py-3.5 flex items-center justify-between gap-gutter-sm">
                <div className="flex flex-col">
                  <span className="font-headline text-label-lg text-on-surface">
                    Windows Desktop Release
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant">
                    v1.0.0 &bull; .exe &bull; Win 10/11 (x64)
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-container text-on-emerald-container font-body text-label-sm">
                  Latest
                </span>
              </div>

              <div className="px-gutter-lg py-3.5 flex items-center justify-between gap-gutter-sm">
                <div className="flex flex-col">
                  <span className="font-headline text-label-lg text-on-surface">
                    Android Mic Release
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant">
                    v1.0.0 &bull; .apk &bull; Android 9.0+
                  </span>
                </div>
                <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                  arrow_downward
                </span>
              </div>
            </a>

            <DesktopPreviewCard />

            {/* Quick Highlights Row */}
            <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-md">
              <div className="rounded-xl glass-tier-2 px-gutter-lg py-gutter-md flex flex-col items-center gap-1">
                <span className="font-headline text-headline-md text-gradient-brand">
                  2 Formats
                </span>
                <span className="font-body text-label-sm text-on-surface-variant">
                  Unicode &amp; ML-TT Karthika
                </span>
              </div>
              <div className="rounded-xl glass-tier-2 px-gutter-lg py-gutter-md flex flex-col items-center gap-1">
                <span className="font-headline text-headline-md text-gradient-brand">
                  100% Local
                </span>
                <span className="font-body text-label-sm text-on-surface-variant">
                  History stays on your device
                </span>
              </div>
              <div className="rounded-xl glass-tier-2 px-gutter-lg py-gutter-md flex flex-col items-center gap-1">
                <span className="font-headline text-headline-md text-gradient-brand">
                  Open Source
                </span>
                <span className="font-body text-label-sm text-on-surface-variant">
                  Zero cost to run &amp; inspect
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Section-by-Section App Explanations */}
        <MobileShowcaseSection />
        <DesktopKarthikaSection />
        <WorkflowSection />

        {/* High-Impact Gradient CTA Banner */}
        <section className="w-full max-w-6xl mx-auto px-gutter-lg pt-gutter-md">
          <div className="rounded-2xl bg-banner-sapphire p-card-pad md:p-section text-center flex flex-col items-center gap-gutter-lg text-on-primary">
            <span className="inline-flex items-center gap-gutter-xs px-3.5 py-1 rounded-full bg-surface/15 border border-surface/25 font-body text-label-sm text-on-primary">
              Privacy-First &bull; Open Source
            </span>

            <h2 className="font-headline text-display-lg-mobile md:text-display-lg text-on-primary max-w-2xl text-balance">
              Ready to Type Malayalam at the Speed of Speech?
            </h2>

            <p className="font-body text-body-lg text-on-primary/85 max-w-xl text-pretty">
              Download the Windows companion and Android mic client, pair them in seconds, and keep every transcript stored privately on your own hardware.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-xs">
              <button
                type="button"
                onClick={() => triggerDownloadNotice('PatterSync-Setup-1.0.0.exe')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-surface text-primary font-body text-label-lg shadow-lg hover:bg-primary-container transition-colors duration-state-change"
              >
                <span>Download for Windows</span>
              </button>

              <a
                href="https://github.com/fahadmb123/patter-sync-system"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-surface/15 border border-surface/30 text-on-primary font-body text-label-lg hover:bg-surface/25 transition-colors duration-state-change"
              >
                <span>View on GitHub</span>
              </a>
            </div>
          </div>
        </section>

        {/* Bottom Architectural Grid + Full Windows & Android Release Details */}
        <ReleasesGridSection onDownload={triggerDownloadNotice} />
      </main>

      <footer className="relative z-10 w-full border-t border-outline/40 bg-surface/25 backdrop-blur-md">
        <div className="w-full max-w-6xl mx-auto px-gutter-lg py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md text-on-surface-variant">
          <span className="font-headline text-label-lg text-on-surface">
            PatterSync
          </span>
          <p className="font-body text-label-sm">
            Windows v1.0.0 &bull; Android v1.0.0 &bull; Open-source Malayalam speech-to-text relay
          </p>
        </div>
      </footer>
    </div>
  );
}
