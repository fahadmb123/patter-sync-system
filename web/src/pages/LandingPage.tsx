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

          <div className="relative z-10 w-full max-w-[1440px] 2xl:max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 pt-10 sm:pt-16 pb-16 sm:pb-24 flex flex-col items-center text-center gap-gutter-lg sm:gap-gutter-xl">
            <div className="inline-flex items-center gap-gutter-sm px-3.5 sm:px-4 py-1.5 rounded-full glass-tier-3">
              <span className="w-2 h-2 rounded-full bg-emerald emerald-glow shrink-0" aria-hidden="true" />
              <span className="font-body text-label-sm text-on-surface">
                Open Source &bull; Android-to-Windows &bull; Local-First
              </span>
            </div>

            <div className="flex flex-col items-center gap-gutter-md max-w-4xl 2xl:max-w-5xl">
              <h1 className="font-headline font-extrabold text-3xl sm:text-5xl md:text-display-xl 2xl:text-[72px] 2xl:leading-[1.08] tracking-[-0.03em] text-on-surface text-balance">
                Speak Malayalam on Phone. Paste Instantly on Windows.
              </h1>
              <p className="font-body text-base sm:text-body-lg 2xl:text-xl text-on-surface-variant max-w-2xl 2xl:max-w-3xl text-pretty">
                PatterSync turns your Android phone into a live speech-to-text microphone for your Windows PC—supporting both modern Malayalam Unicode and legacy ML-TT Karthika for Word 2007.
              </p>
            </div>

            <div id="download" className="w-full sm:w-auto flex flex-col items-center gap-gutter-md">
              <div className="w-full sm:w-auto flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-gutter-md">
                <button
                  type="button"
                  onClick={() => triggerDownloadNotice('PatterSync-Setup-1.0.0.exe')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 sm:py-4 rounded-full btn-sapphire bg-primary text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M3 5.5L10.5 4.4V11.5H3V5.5ZM11.5 4.2L21 2.8V11.5H11.5V4.2ZM3 12.5H10.5V19.6L3 18.5V12.5ZM11.5 12.5H21V21.2L11.5 19.8V12.5Z" />
                  </svg>
                  <span className="font-body text-label-lg">
                    Download for Windows (.exe)
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => triggerDownloadNotice('PatterSync-1.0.0.apk')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 sm:py-4 rounded-full glass-tier-3 text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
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

            {/* Clean Quick Link to Bottom Release Squares */}
            <a
              href="#releases"
              className="inline-flex flex-wrap items-center justify-center gap-gutter-sm px-4 sm:px-gutter-lg py-2.5 rounded-full glass-tier-3 text-on-surface hover:bg-surface/80 transition-colors duration-state-change"
            >
              <span className="font-body text-label-sm">
                Windows v1.0.0 &amp; Android v1.0.0 &bull; View Full Release Details
              </span>
              <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                arrow_downward
              </span>
            </a>

            <DesktopPreviewCard />

            {/* Quick Highlights Row */}
            <div className="w-full max-w-5xl 2xl:max-w-6xl grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-md">
              <div className="rounded-xl glass-tier-2 px-gutter-lg py-gutter-md flex flex-col items-center gap-1">
                <span className="font-headline font-extrabold text-headline-md tracking-[-0.02em] text-on-surface">
                  2 Formats
                </span>
                <span className="font-body text-label-sm text-on-surface-variant">
                  Unicode &amp; ML-TT Karthika
                </span>
              </div>
              <div className="rounded-xl glass-tier-2 px-gutter-lg py-gutter-md flex flex-col items-center gap-1">
                <span className="font-headline font-extrabold text-headline-md tracking-[-0.02em] text-on-surface">
                  100% Local
                </span>
                <span className="font-body text-label-sm text-on-surface-variant">
                  History stays on your device
                </span>
              </div>
              <div className="rounded-xl glass-tier-2 px-gutter-lg py-gutter-md flex flex-col items-center gap-1">
                <span className="font-headline font-extrabold text-headline-md tracking-[-0.02em] text-on-surface">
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
        <section className="w-full max-w-[1440px] 2xl:max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 pt-gutter-md">
          <div className="rounded-2xl bg-banner-sapphire p-6 sm:p-card-pad md:p-section text-center flex flex-col items-center gap-gutter-lg text-on-primary">
            <span className="inline-flex items-center gap-gutter-xs px-3.5 py-1 rounded-full bg-surface/15 border border-surface/25 font-body text-label-sm text-on-primary">
              Privacy-First &bull; Open Source
            </span>

            <h2 className="font-headline font-extrabold text-2xl sm:text-display-lg-mobile md:text-display-lg 2xl:text-[52px] 2xl:leading-[1.12] tracking-[-0.025em] text-on-primary max-w-3xl text-balance">
              Ready to Type Malayalam at the Speed of Speech?
            </h2>

            <p className="font-body text-base sm:text-body-lg 2xl:text-xl text-on-primary/85 max-w-2xl text-pretty">
              Download the Windows companion and Android mic client, pair them in seconds, and keep every transcript stored privately on your own hardware.
            </p>

            <div className="w-full sm:w-auto flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-gutter-md pt-gutter-xs">
              <button
                type="button"
                onClick={() => triggerDownloadNotice('PatterSync-Setup-1.0.0.exe')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-surface text-primary font-body text-label-lg shadow-lg hover:bg-primary-container transition-colors duration-state-change"
              >
                <span>Download for Windows</span>
              </button>

              <a
                href="https://github.com/fahadmb123/patter-sync-system"
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-surface/15 border border-surface/30 text-on-primary font-body text-label-lg hover:bg-surface/25 transition-colors duration-state-change"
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
        <div className="w-full max-w-[1440px] 2xl:max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md text-center sm:text-left text-on-surface-variant">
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
