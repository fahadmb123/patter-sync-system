import { RELEASE_HISTORY_ROWS } from '../../data/releases';
import { SITE_LINKS } from '../../data/site';
import { ActionButton } from '../ui/ActionButton';
import { GlassCard } from '../ui/GlassCard';
import { MaterialIcon } from '../ui/Icons';

interface ReleaseTableProps {
  onDownload: (artifact: string) => void;
}

/**
 * Displays the three latest releases in a responsive table; downloads are enabled only for the latest version.
 */
export function ReleaseTable({ onDownload }: ReleaseTableProps) {
  return (
    <GlassCard variant="tier-2" className="w-full rounded-2xl overflow-hidden text-left">
      <div className="px-5 sm:px-gutter-xl py-4 border-b border-outline/45 flex flex-wrap items-center justify-between gap-gutter-sm">
        <div>
          <h3 className="font-headline font-extrabold text-title-md text-on-surface tracking-[-0.015em]">
            Release Versions &amp; Changelog
          </h3>
          <p className="font-body font-semibold text-label-sm text-on-surface-variant">
            Latest downloadable release alongside previous version details and release dates
          </p>
        </div>

        <a
          href={SITE_LINKS.releases}
          target="_blank"
          rel="noreferrer"
          className="font-body font-bold text-label-sm text-primary hover:underline"
        >
          View Releases on GitHub &rarr;
        </a>
      </div>

      {/* Desktop / Tablet Table View */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-outline/45 bg-surface/35 text-left">
              <th className="py-3.5 px-gutter-lg font-headline font-bold text-label-sm text-on-surface uppercase tracking-wider">
                Version
              </th>
              <th className="py-3.5 px-gutter-lg font-headline font-bold text-label-sm text-on-surface uppercase tracking-wider">
                Release Name
              </th>
              <th className="py-3.5 px-gutter-lg font-headline font-bold text-label-sm text-on-surface uppercase tracking-wider">
                Date
              </th>
              <th className="py-3.5 px-gutter-lg font-headline font-bold text-label-sm text-on-surface uppercase tracking-wider">
                Windows Desktop
              </th>
              <th className="py-3.5 px-gutter-lg font-headline font-bold text-label-sm text-on-surface uppercase tracking-wider">
                Android App
              </th>
              <th className="py-3.5 px-gutter-lg font-headline font-bold text-label-sm text-on-surface uppercase tracking-wider">
                Highlights
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline/40">
            {RELEASE_HISTORY_ROWS.map((row) => (
              <tr
                key={row.version}
                className={row.isLatest ? 'bg-surface/60' : 'bg-surface/15'}
              >
                <td className="py-4 px-gutter-lg whitespace-nowrap align-top">
                  <div className="inline-flex items-center gap-2">
                    <span className="font-mono font-bold text-title-md text-on-surface">
                      {row.version}
                    </span>
                    {row.isLatest && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-container text-on-emerald-container font-body font-bold text-label-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald" />
                        Latest
                      </span>
                    )}
                  </div>
                </td>

                <td className="py-4 px-gutter-lg whitespace-nowrap align-top">
                  <div className="flex flex-col">
                    <span className="font-headline font-extrabold text-label-lg text-on-surface">
                      {row.releaseName}
                    </span>
                    <span className="font-body font-semibold text-label-sm text-on-surface-variant">
                      {row.channel}
                    </span>
                  </div>
                </td>

                <td className="py-4 px-gutter-lg whitespace-nowrap align-top font-body font-semibold text-body-md text-on-surface-variant tabular-nums">
                  {row.releaseDate}
                </td>

                <td className="py-4 px-gutter-lg whitespace-nowrap align-top">
                  {row.isLatest && row.windowsArtifact ? (
                    <ActionButton
                      variant="primary"
                      size="sm"
                      icon={<MaterialIcon name="download" className="text-[15px]" />}
                      onClick={() => onDownload(row.windowsArtifact!)}
                    >
                      {row.windowsLabel}
                    </ActionButton>
                  ) : (
                    <span className="font-body font-medium text-label-sm text-on-surface-variant">
                      {row.windowsLabel} &bull; Archived
                    </span>
                  )}
                </td>

                <td className="py-4 px-gutter-lg whitespace-nowrap align-top">
                  {row.isLatest && row.androidArtifact ? (
                    <ActionButton
                      variant="glass"
                      size="sm"
                      icon={<MaterialIcon name="android" className="text-[15px]" />}
                      onClick={() => onDownload(row.androidArtifact!)}
                    >
                      {row.androidLabel}
                    </ActionButton>
                  ) : (
                    <span className="font-body font-medium text-label-sm text-on-surface-variant">
                      {row.androidLabel} &bull; Archived
                    </span>
                  )}
                </td>

                <td className="py-4 px-gutter-lg align-top font-body font-medium text-body-md text-on-surface-variant max-w-md">
                  {row.summary}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile / Tablet Stacked View */}
      <div className="lg:hidden divide-y divide-outline/40">
        {RELEASE_HISTORY_ROWS.map((row) => (
          <div
            key={row.version}
            className={`p-5 flex flex-col gap-3 ${
              row.isLatest ? 'bg-surface/60' : 'bg-surface/15'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-title-md text-on-surface">
                  {row.version}
                </span>
                <span className="font-headline font-extrabold text-label-lg text-on-surface">
                  &bull; {row.releaseName}
                </span>
                {row.isLatest && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-container text-on-emerald-container font-body font-bold text-label-sm">
                    Latest
                  </span>
                )}
              </div>
              <span className="font-body font-semibold text-label-sm text-on-surface-variant tabular-nums">
                {row.releaseDate}
              </span>
            </div>

            <p className="font-body font-medium text-body-md text-on-surface-variant">
              {row.summary}
            </p>

            {row.isLatest && row.windowsArtifact && row.androidArtifact ? (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <ActionButton
                  variant="primary"
                  size="sm"
                  icon={<MaterialIcon name="download" className="text-[15px]" />}
                  onClick={() => onDownload(row.windowsArtifact!)}
                >
                  {row.windowsLabel}
                </ActionButton>
                <ActionButton
                  variant="glass"
                  size="sm"
                  icon={<MaterialIcon name="android" className="text-[15px]" />}
                  onClick={() => onDownload(row.androidArtifact!)}
                >
                  {row.androidLabel}
                </ActionButton>
              </div>
            ) : (
              <p className="font-body font-medium text-label-sm text-on-surface-variant">
                {row.channel} &bull; {row.windowsLabel} &bull; {row.androidLabel}
              </p>
            )}
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
