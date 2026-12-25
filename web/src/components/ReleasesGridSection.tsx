import { useState } from 'react';
import { ReleaseTable, type ReleaseVersion } from './ReleaseTable';

interface ReleasesGridSectionProps {
  onDownload: (artifact: string) => void;
}

interface PlatformRelease {
  platform: string;
  subtitle: string;
  version: string;
  status: string;
  releaseDate: string;
  compatibility: string;
  downloadLabel: string;
  artifact: string;
  fileSize: string;
  highlights: string[];
}

const RELEASES_BY_VERSION: Record<
  ReleaseVersion,
  { desktop: PlatformRelease; android: PlatformRelease }
> = {
  '1.0.0': {
    desktop: {
      platform: 'Windows Desktop',
      subtitle: 'Companion App & Font Converter',
      version: 'v1.0.0',
      status: 'Latest Stable',
      releaseDate: 'Dec 25, 2026',
      compatibility: 'Win 10 / 11 (x64)',
      downloadLabel: 'Download for Windows (.exe)',
      artifact: 'PatterSync-Setup-1.0.0.exe',
      fileSize: '42.8 MB',
      highlights: [
        'Frameless liquid-glass desktop workspace with live transcript feed',
        'Instant Unicode and legacy ML-TT Karthika copy for Word 2007',
        'Local-first transcript history and BYOK speech API settings',
      ],
    },
    android: {
      platform: 'Android Mic App',
      subtitle: 'Wireless Malayalam Voice Client',
      version: 'v1.0.0',
      status: 'Latest Stable',
      releaseDate: 'Dec 25, 2026',
      compatibility: 'Android 9.0+',
      downloadLabel: 'Download for Android (.apk)',
      artifact: 'PatterSync-1.0.0.apk',
      fileSize: '18.4 MB',
      highlights: [
        'One-tap pulsing microphone button with live audio waveform',
        'Quick 6-digit PIN and QR code pairing to your Windows desktop',
        'Slide-up drawer for local history and Unicode / ML-TT sync mode',
      ],
    },
  },
  '0.9.5-rc': {
    desktop: {
      platform: 'Windows Desktop',
      subtitle: 'Companion App & Font Converter',
      version: 'v0.9.5 RC',
      status: 'Release Candidate',
      releaseDate: 'Dec 19, 2026',
      compatibility: 'Win 10 / 11 (x64)',
      downloadLabel: 'Download RC (.exe)',
      artifact: 'PatterSync-Setup-0.9.5-rc.exe',
      fileSize: '41.6 MB',
      highlights: [
        'Polished Malayalam conjunct line-height and frameless drag controls',
        'Faster clipboard conversion pipeline for legacy Word 2007 documents',
        'Added local storage persistence for API keys and copy preferences',
      ],
    },
    android: {
      platform: 'Android Mic App',
      subtitle: 'Wireless Malayalam Voice Client',
      version: 'v0.9.5 RC',
      status: 'Release Candidate',
      releaseDate: 'Dec 19, 2026',
      compatibility: 'Android 9.0+',
      downloadLabel: 'Download RC (.apk)',
      artifact: 'PatterSync-0.9.5-rc.apk',
      fileSize: '17.8 MB',
      highlights: [
        'Added 12-bar live audio level meter and timer feedback during capture',
        'Introduced QR viewfinder pairing screen alongside 6-digit PIN linking',
        'Optimized glassmorphism contrast over ambient mesh gradients',
      ],
    },
  },
  '0.9.0-beta': {
    desktop: {
      platform: 'Windows Desktop',
      subtitle: 'Companion App & Font Converter',
      version: 'v0.9.0 Beta',
      status: 'Beta Archive',
      releaseDate: 'Dec 12, 2026',
      compatibility: 'Win 10 / 11 (x64)',
      downloadLabel: 'Download Beta (.zip)',
      artifact: 'PatterSync-0.9.0-win-x64.zip',
      fileSize: '39.1 MB',
      highlights: [
        'Early portable desktop build for testing Malayalam speech relay',
        'First pass of the ML-TT Karthika legacy clipboard formatter',
        'Basic local history storage without installer packaging',
      ],
    },
    android: {
      platform: 'Android Mic App',
      subtitle: 'Wireless Malayalam Voice Client',
      version: 'v0.9.0 Beta',
      status: 'Beta Archive',
      releaseDate: 'Dec 12, 2026',
      compatibility: 'Android 9.0+',
      downloadLabel: 'Download Beta (.apk)',
      artifact: 'PatterSync-0.9.0-beta.apk',
      fileSize: '16.9 MB',
      highlights: [
        'Initial Android voice streaming prototype for local relay tests',
        'Manual 6-digit PIN connection screen for Windows companion',
        'Minimal live Malayalam preview card below the record control',
      ],
    },
  },
};

const VERSION_TABS: { id: ReleaseVersion; label: string }[] = [
  { id: '1.0.0', label: 'v1.0.0 (Latest)' },
  { id: '0.9.5-rc', label: 'v0.9.5 RC' },
  { id: '0.9.0-beta', label: 'v0.9.0 Beta' },
];

export function ReleasesGridSection({ onDownload }: ReleasesGridSectionProps) {
  const [selectedVersion, setSelectedVersion] = useState<ReleaseVersion>('1.0.0');
  const current = RELEASES_BY_VERSION[selectedVersion];

  const cards = [
    {
      key: 'desktop',
      data: current.desktop,
      icon: 'laptop_windows',
      cardClass: 'card-square-windows',
    },
    {
      key: 'android',
      data: current.android,
      icon: 'android',
      cardClass: 'card-square-android',
    },
  ];

  return (
    <section
      id="releases"
      aria-labelledby="releases-heading"
      className="relative w-full pt-16 sm:pt-20 pb-20 sm:pb-24 px-4 sm:px-6 lg:px-10 2xl:px-16 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-pattern mask-grid-bottom"
      />

      <div className="relative z-10 w-full max-w-[1440px] 2xl:max-w-[1640px] mx-auto flex flex-col gap-gutter-xl">
        <div className="flex flex-col items-center text-center gap-gutter-md max-w-4xl mx-auto">
          <span className="inline-flex items-center gap-gutter-sm px-4 py-1.5 rounded-full glass-tier-3">
            <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
              deployed_code
            </span>
            <span className="font-body text-label-sm text-on-surface">
              Desktop &amp; Android Releases
            </span>
          </span>

          <h2
            id="releases-heading"
            className="font-headline text-3xl sm:text-display-lg-mobile md:text-display-lg 2xl:text-[52px] 2xl:leading-[1.12] text-on-surface tracking-tight text-balance"
          >
            Download Every{' '}
            <span className="text-gradient-brand">PatterSync Release.</span>
          </h2>

          <p className="font-body text-base sm:text-body-lg 2xl:text-xl text-on-surface-variant text-pretty">
            Compare benchmarks across our three latest releases and download matching builds for Windows and Android.
          </p>

          {/* 3-Version Selector Pill */}
          <div
            role="tablist"
            aria-label="Release version selector"
            className="inline-flex flex-wrap justify-center items-center p-1 sm:p-1.5 rounded-full glass-tier-2 gap-1 mt-gutter-xs"
          >
            {VERSION_TABS.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selectedVersion === tab.id}
                onClick={() => setSelectedVersion(tab.id)}
                className={`px-3.5 sm:px-gutter-lg py-2 rounded-full font-body text-label-sm sm:text-label-lg transition-colors duration-state-change ${
                  selectedVersion === tab.id
                    ? 'btn-sapphire bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Two Large Gradient Square Release Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg xl:gap-gutter-xl text-left">
          {cards.map(({ key, data, icon, cardClass }) => (
            <article
              key={key}
              className={`rounded-2xl sm:rounded-[32px] ${cardClass} p-5 sm:p-8 lg:p-card-pad lg:min-h-[420px] flex flex-col justify-between gap-gutter-lg`}
            >
              <div className="flex flex-col gap-gutter-lg">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-sm sm:gap-gutter-md">
                  <div className="inline-flex items-center gap-gutter-md">
                    <span className="inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-2xl btn-sapphire bg-primary text-on-primary shrink-0">
                      <span className="material-symbols-outlined text-[22px] sm:text-[24px]" aria-hidden="true">
                        {icon}
                      </span>
                    </span>
                    <div className="flex flex-col">
                      <h3 className="font-headline text-headline-md text-on-surface">
                        {data.platform}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {data.subtitle}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center self-start gap-1.5 px-3.5 py-1.5 rounded-full glass-tier-3 font-body text-label-sm text-on-surface shrink-0">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        selectedVersion === '1.0.0'
                          ? 'bg-emerald emerald-glow'
                          : 'bg-primary'
                      }`}
                      aria-hidden="true"
                    />
                    {data.version} &bull; {data.status}
                  </span>
                </div>

                {/* Clean Key Details */}
                <div className="rounded-2xl glass-tier-3 p-gutter-md grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm sm:gap-gutter-md">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-body text-label-sm text-on-surface-variant">
                      Compatibility
                    </span>
                    <span className="font-body text-label-lg text-on-surface">
                      {data.compatibility}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-body text-label-sm text-on-surface-variant">
                      File Size
                    </span>
                    <span className="font-body text-label-lg text-on-surface tabular-nums">
                      {data.fileSize}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-body text-label-sm text-on-surface-variant">
                      Released
                    </span>
                    <span className="font-body text-label-lg text-on-surface">
                      {data.releaseDate}
                    </span>
                  </div>
                </div>

                {/* Release Notes */}
                <ul className="flex flex-col gap-3 font-body text-body-md text-on-surface">
                  {data.highlights.map((note) => (
                    <li key={note} className="flex items-start gap-gutter-sm">
                      <span
                        className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Row */}
              <div className="pt-gutter-md border-t border-surface/80 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm sm:gap-gutter-md">
                <button
                  type="button"
                  onClick={() => onDownload(data.artifact)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full btn-sapphire bg-primary text-on-primary font-body text-label-lg transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    download
                  </span>
                  <span>{data.downloadLabel}</span>
                </button>

                <a
                  href="https://github.com/fahadmb123/patter-sync-system/releases"
                  target="_blank"
                  rel="noreferrer"
                  className="text-center font-body text-label-lg text-primary hover:underline"
                >
                  GitHub Releases &rarr;
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* 3-Version Release Table */}
        <ReleaseTable
          selectedVersion={selectedVersion}
          onSelectVersion={setSelectedVersion}
          onDownload={onDownload}
        />
      </div>
    </section>
  );
}
