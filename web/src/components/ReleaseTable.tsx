export type ReleaseVersion = '1.0.0' | '0.9.5-rc' | '0.9.0-beta';

interface ReleaseTableRow {
  id: ReleaseVersion;
  version: string;
  releaseName: string;
  channel: string;
  isLatest: boolean;
  releaseDate: string;
  windowsArtifact: string;
  windowsLabel: string;
  androidArtifact: string;
  androidLabel: string;
  summary: string;
}

const RELEASE_ROWS: ReleaseTableRow[] = [
  {
    id: '1.0.0',
    version: 'v1.0.0',
    releaseName: 'Fluent Bloom',
    channel: 'Latest Stable',
    isLatest: true,
    releaseDate: 'Dec 25, 2026',
    windowsArtifact: 'PatterSync-Setup-1.0.0.exe',
    windowsLabel: 'Win (.exe) • 42.8 MB',
    androidArtifact: 'PatterSync-1.0.0.apk',
    androidLabel: 'APK • 18.4 MB',
    summary:
      'Frameless desktop workspace, Word 2007 ML-TT Karthika converter, QR/PIN phone pairing, and local history.',
  },
  {
    id: '0.9.5-rc',
    version: 'v0.9.5',
    releaseName: 'Karthika Bridge',
    channel: 'Release Candidate',
    isLatest: false,
    releaseDate: 'Dec 19, 2026',
    windowsArtifact: 'PatterSync-Setup-0.9.5-rc.exe',
    windowsLabel: 'Win (.exe) • 41.6 MB',
    androidArtifact: 'PatterSync-0.9.5-rc.apk',
    androidLabel: 'APK • 17.8 MB',
    summary:
      'Malayalam diacritic spacing polish, 12-bar live audio level meter, and persistent local copy preferences.',
  },
  {
    id: '0.9.0-beta',
    version: 'v0.9.0',
    releaseName: 'First Relay',
    channel: 'Beta Archive',
    isLatest: false,
    releaseDate: 'Dec 12, 2026',
    windowsArtifact: 'PatterSync-0.9.0-win-x64.zip',
    windowsLabel: 'Win (.zip) • 39.1 MB',
    androidArtifact: 'PatterSync-0.9.0-beta.apk',
    androidLabel: 'APK • 16.9 MB',
    summary:
      'Initial portable Windows build and Android mic prototype with 6-digit PIN pairing.',
  },
];

interface ReleaseTableProps {
  selectedVersion: ReleaseVersion;
  onSelectVersion: (version: ReleaseVersion) => void;
  onDownload: (artifact: string) => void;
}

export function ReleaseTable({
  selectedVersion,
  onSelectVersion,
  onDownload,
}: ReleaseTableProps) {
  return (
    <div className="w-full rounded-2xl glass-tier-2 overflow-hidden text-left">
      <div className="px-5 sm:px-gutter-xl py-4 border-b border-outline/45 flex flex-wrap items-center justify-between gap-gutter-sm">
        <div>
          <h3 className="font-headline text-title-md text-on-surface">
            Release Versions &amp; Downloads
          </h3>
          <p className="font-body text-label-sm text-on-surface-variant">
            Three latest PatterSync builds across Windows Desktop and Android Mic
          </p>
        </div>

        <a
          href="https://github.com/fahadmb123/patter-sync-system/releases"
          target="_blank"
          rel="noreferrer"
          className="font-body text-label-sm text-primary hover:underline"
        >
          View All Releases on GitHub &rarr;
        </a>
      </div>

      {/* Desktop / Tablet Table View */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-outline/45 bg-surface/35 text-left">
              <th className="py-3.5 px-gutter-lg font-headline text-label-sm text-on-surface-variant uppercase tracking-wider">
                Version
              </th>
              <th className="py-3.5 px-gutter-lg font-headline text-label-sm text-on-surface-variant uppercase tracking-wider">
                Release Name
              </th>
              <th className="py-3.5 px-gutter-lg font-headline text-label-sm text-on-surface-variant uppercase tracking-wider">
                Date
              </th>
              <th className="py-3.5 px-gutter-lg font-headline text-label-sm text-on-surface-variant uppercase tracking-wider">
                Windows Desktop
              </th>
              <th className="py-3.5 px-gutter-lg font-headline text-label-sm text-on-surface-variant uppercase tracking-wider">
                Android App
              </th>
              <th className="py-3.5 px-gutter-lg font-headline text-label-sm text-on-surface-variant uppercase tracking-wider">
                Highlights
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline/40">
            {RELEASE_ROWS.map((row) => {
              const active = selectedVersion === row.id;
              return (
                <tr
                  key={row.id}
                  onClick={() => onSelectVersion(row.id)}
                  className={`cursor-pointer transition-colors duration-state-change ${
                    active ? 'bg-surface/65' : 'hover:bg-surface/40'
                  }`}
                >
                  <td className="py-4 px-gutter-lg whitespace-nowrap align-top">
                    <div className="inline-flex items-center gap-2">
                      <span className="font-mono text-title-md text-on-surface">
                        {row.version}
                      </span>
                      {row.isLatest && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-container text-on-emerald-container font-body text-label-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald" />
                          Latest
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-4 px-gutter-lg whitespace-nowrap align-top">
                    <div className="flex flex-col">
                      <span className="font-headline text-label-lg text-on-surface">
                        {row.releaseName}
                      </span>
                      <span className="font-body text-label-sm text-on-surface-variant">
                        {row.channel}
                      </span>
                    </div>
                  </td>

                  <td className="py-4 px-gutter-lg whitespace-nowrap align-top font-body text-body-md text-on-surface-variant tabular-nums">
                    {row.releaseDate}
                  </td>

                  <td
                    className="py-4 px-gutter-lg whitespace-nowrap align-top"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onDownload(row.windowsArtifact)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-tier-3 text-on-surface hover:text-primary font-body text-label-sm transition-colors duration-state-change"
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        download
                      </span>
                      <span>{row.windowsLabel}</span>
                    </button>
                  </td>

                  <td
                    className="py-4 px-gutter-lg whitespace-nowrap align-top"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onDownload(row.androidArtifact)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-tier-3 text-on-surface hover:text-primary font-body text-label-sm transition-colors duration-state-change"
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        android
                      </span>
                      <span>{row.androidLabel}</span>
                    </button>
                  </td>

                  <td className="py-4 px-gutter-lg align-top font-body text-body-md text-on-surface-variant max-w-md">
                    {row.summary}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile / Small Tablet Card Rows */}
      <div className="lg:hidden divide-y divide-outline/40">
        {RELEASE_ROWS.map((row) => {
          const active = selectedVersion === row.id;
          return (
            <div
              key={row.id}
              onClick={() => onSelectVersion(row.id)}
              className={`p-5 flex flex-col gap-3 transition-colors duration-state-change ${
                active ? 'bg-surface/65' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-title-md text-on-surface">
                    {row.version}
                  </span>
                  <span className="font-headline text-label-lg text-on-surface">
                    &bull; {row.releaseName}
                  </span>
                </div>
                <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                  {row.releaseDate}
                </span>
              </div>

              <p className="font-body text-body-md text-on-surface-variant">
                {row.summary}
              </p>

              <div
                className="flex flex-wrap items-center gap-2 pt-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => onDownload(row.windowsArtifact)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-tier-3 text-on-surface font-body text-label-sm"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    download
                  </span>
                  <span>{row.windowsLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDownload(row.androidArtifact)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-tier-3 text-on-surface font-body text-label-sm"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    android
                  </span>
                  <span>{row.androidLabel}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
