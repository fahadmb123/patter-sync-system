import { useState } from 'react';

interface ReleasesGridSectionProps {
  onDownload: (artifact: string) => void;
}

const RELEASE_PLATFORMS = [
  {
    id: 'desktop',
    platform: 'Windows Desktop',
    badge: 'Stable • v1.0.0',
    icon: 'laptop_windows',
    artifact: 'PatterSync-Setup-1.0.0.exe',
    size: '42.8 MB',
    requirements: 'Windows 10 / 11 (64-bit)',
    released: 'Dec 25, 2026',
    sha256: '8f3a9c12...e41b09d7',
    highlights: [
      'Frameless 3-tier liquid-glass companion UI',
      'Live Malayalam Unicode + ML-TT Karthika output for Word 2007',
      'Local-first transcript history & BYOK speech API support',
    ],
  },
  {
    id: 'android',
    platform: 'Android Mic Client',
    badge: 'Stable • v1.0.0',
    icon: 'android',
    artifact: 'PatterSync-1.0.0.apk',
    size: '18.4 MB',
    requirements: 'Android 9.0+ (arm64 / universal)',
    released: 'Dec 25, 2026',
    sha256: '4d92b71e...a108f3c2',
    highlights: [
      'One-tap pulsing mic capture with 12-bar live waveform level',
      '6-digit PIN & QR pairing with instant Windows connection status',
      'Slide-up history & Unicode / ML-TT Karthika sync toggle drawer',
    ],
  },
];

const VERSION_LOG = [
  {
    version: 'v1.0.0',
    channel: 'Latest',
    date: 'Dec 25, 2026',
    windows: 'PatterSync-Setup-1.0.0.exe (42.8 MB)',
    android: 'PatterSync-1.0.0.apk (18.4 MB)',
    summary: 'Initial public release with desktop companion, Android mic client, and ML-TT Karthika bridge.',
  },
  {
    version: 'v0.9.0-beta',
    channel: 'Archive',
    date: 'Dec 12, 2026',
    windows: 'PatterSync-0.9.0-win-x64.zip (39.1 MB)',
    android: 'PatterSync-0.9.0-beta.apk (16.9 MB)',
    summary: 'Early prototype testing low-latency local relay and Karthika glyph mapping.',
  },
];

export function ReleasesGridSection({ onDownload }: ReleasesGridSectionProps) {
  const [expandedHash, setExpandedHash] = useState<string | null>(null);

  return (
    <section
      id="releases"
      aria-labelledby="releases-heading"
      className="relative w-full pt-24 pb-20 px-gutter-lg overflow-hidden"
    >
      {/* Bottom Horizontal + Vertical Architectural Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-pattern mask-grid-bottom"
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col gap-gutter-xl">
        <div className="flex flex-col items-center text-center gap-gutter-md max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-gutter-sm px-3.5 py-1.5 rounded-full glass-tier-3">
            <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
              deployed_code
            </span>
            <span className="font-body text-label-sm text-on-surface">
              04 &bull; Release Details &amp; Version Matrix
            </span>
          </span>

          <h2
            id="releases-heading"
            className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface tracking-tight text-balance"
          >
            Every{' '}
            <span className="text-gradient-brand">Windows &amp; Android Release</span>{' '}
            in One Grid.
          </h2>

          <p className="font-body text-body-lg text-on-surface-variant text-pretty">
            Inspect current builds, system requirements, package formats, and full version history across both platforms.
          </p>
        </div>

        {/* Structured Horizontal + Vertical Grid Matrix */}
        <div className="rounded-2xl glass-tier-2 overflow-hidden border border-surface/85">
          {/* Top 2-Column Platform Cards separated by vertical & horizontal hairlines */}
          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-outline/60 text-left">
            {RELEASE_PLATFORMS.map((rel) => (
              <article key={rel.id} className="p-gutter-xl flex flex-col justify-between gap-gutter-lg">
                <div className="flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <div className="inline-flex items-center gap-gutter-sm">
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-full btn-sapphire bg-primary text-on-primary">
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          {rel.icon}
                        </span>
                      </span>
                      <div>
                        <h3 className="font-headline text-headline-md text-on-surface">
                          {rel.platform}
                        </h3>
                        <p className="font-body text-label-sm text-on-surface-variant">
                          {rel.requirements}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-container text-on-emerald-container font-mono text-mono-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald" aria-hidden="true" />
                      {rel.badge}
                    </span>
                  </div>

                  {/* Mini Spec Grid (Horizontal + Vertical) */}
                  <div className="grid grid-cols-3 divide-x divide-outline/50 rounded-xl glass-tier-3 border border-surface/80 overflow-hidden">
                    <div className="p-3 flex flex-col gap-0.5">
                      <span className="font-body text-label-sm text-on-surface-variant">
                        Package
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface truncate" title={rel.artifact}>
                        {rel.artifact.split('-').pop()}
                      </span>
                    </div>
                    <div className="p-3 flex flex-col gap-0.5">
                      <span className="font-body text-label-sm text-on-surface-variant">
                        Size
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                        {rel.size}
                      </span>
                    </div>
                    <div className="p-3 flex flex-col gap-0.5">
                      <span className="font-body text-label-sm text-on-surface-variant">
                        Released
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                        {rel.released}
                      </span>
                    </div>
                  </div>

                  <ul className="flex flex-col gap-2 font-body text-body-md text-on-surface">
                    {rel.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-gutter-sm">
                        <span
                          className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5"
                          aria-hidden="true"
                        >
                          check_circle
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline/40">
                  <button
                    type="button"
                    onClick={() => onDownload(rel.artifact)}
                    className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full btn-sapphire bg-primary text-on-primary font-body text-label-lg transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      download
                    </span>
                    <span>Download {rel.artifact}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedHash((prev) => (prev === rel.id ? null : rel.id))
                    }
                    className="px-3 py-2 rounded-full glass-tier-3 font-mono text-mono-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
                  >
                    {expandedHash === rel.id ? `SHA-256: ${rel.sha256}` : 'SHA-256'}
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Bottom Changelog Table Grid */}
          <div className="border-t border-outline/60 bg-surface/[0.28] text-left">
            <div className="px-gutter-xl py-3 border-b border-outline/50 flex items-center justify-between gap-gutter-md">
              <span className="font-headline text-label-lg text-on-surface">
                Release Changelog
              </span>
              <a
                href="https://github.com/fahadmb123/patter-sync-system/releases"
                target="_blank"
                rel="noreferrer"
                className="font-body text-label-sm text-primary hover:underline"
              >
                All GitHub Releases &rarr;
              </a>
            </div>

            <div className="divide-y divide-outline/45">
              {VERSION_LOG.map((row) => (
                <div
                  key={row.version}
                  className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-outline/40"
                >
                  <div className="md:col-span-2 p-gutter-md flex items-center justify-between md:flex-col md:items-start md:justify-center gap-1">
                    <span className="font-mono text-title-md text-on-surface">
                      {row.version}
                    </span>
                    <span className="font-body text-label-sm text-on-surface-variant">
                      {row.channel} &bull; {row.date}
                    </span>
                  </div>
                  <div className="md:col-span-3 p-gutter-md flex flex-col justify-center gap-0.5">
                    <span className="font-body text-label-sm text-on-surface-variant">
                      Windows Build
                    </span>
                    <span className="font-mono text-mono-sm text-on-surface">
                      {row.windows}
                    </span>
                  </div>
                  <div className="md:col-span-3 p-gutter-md flex flex-col justify-center gap-0.5">
                    <span className="font-body text-label-sm text-on-surface-variant">
                      Android Build
                    </span>
                    <span className="font-mono text-mono-sm text-on-surface">
                      {row.android}
                    </span>
                  </div>
                  <div className="md:col-span-4 p-gutter-md flex items-center">
                    <p className="font-body text-body-md text-on-surface-variant">
                      {row.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
