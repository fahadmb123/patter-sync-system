import {
  FALLBACK_RELEASES,
  GITHUB_RELEASES_URL,
  type ParsedRelease,
} from '../../../config/releases';
import { ActionButton, GlassCard, MaterialIcon } from '../../../shared/components/ui';

interface ReleaseTableProps {
  releases?: ParsedRelease[];
  isLoading?: boolean;
  onDownload: (artifact: string) => void;
}

const TABLE_COLUMNS = [
  'Version',
  'Release Name',
  'Date',
  'Windows Desktop',
  'Android App',
  'Highlights',
] as const;

function LatestBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-emerald-container text-on-emerald-container font-body font-bold text-label-sm ${
        compact ? 'px-2 py-0.5' : 'px-2.5 py-0.5'
      }`}
    >
      {!compact && <span className="w-1.5 h-1.5 rounded-full bg-emerald" />}
      Latest
    </span>
  );
}

function ReleaseDownloadActions({
  row,
  onDownload,
}: {
  row: ParsedRelease;
  onDownload: (artifact: string) => void;
}) {
  if (!row.windowsAsset && !row.androidAsset) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2 pt-1">
      {row.windowsAsset && (
        <ActionButton
          variant={row.isLatest ? 'primary' : 'glass'}
          size="sm"
          href={row.windowsAsset.downloadUrl}
          target="_blank"
          rel="noreferrer"
          icon={<MaterialIcon name="download" className="text-[15px]" />}
          onClick={() => onDownload(row.windowsAsset!.name)}
        >
          Win (.exe) &bull; {row.windowsAsset.sizeMb}
        </ActionButton>
      )}
      {row.androidAsset && (
        <ActionButton
          variant="glass"
          size="sm"
          href={row.androidAsset.downloadUrl}
          target="_blank"
          rel="noreferrer"
          icon={<MaterialIcon name="android" className="text-[15px]" />}
          onClick={() => onDownload(row.androidAsset!.name)}
        >
          APK &bull; {row.androidAsset.sizeMb}
        </ActionButton>
      )}
    </div>
  );
}

function TableSkeletonRow() {
  return (
    <tr className="bg-surface/25 animate-pulse">
      {[0, 1, 2, 3, 4, 5].map((cell) => (
        <td key={cell} className="py-4 px-gutter-lg align-top">
          <div className={`h-5 rounded-lg bg-surface/65 ${cell === 5 ? 'w-64' : 'w-28'}`} />
        </td>
      ))}
    </tr>
  );
}

function MobileSkeletonCard() {
  return (
    <div className="p-5 flex flex-col gap-3 bg-surface/25 animate-pulse">
      <div className="flex items-center justify-between gap-2">
        <div className="h-5 w-36 rounded-lg bg-surface/70" />
        <div className="h-4 w-24 rounded-lg bg-surface/60" />
      </div>
      <div className="h-4 w-full rounded bg-surface/55" />
      <div className="flex gap-2">
        <div className="h-8 w-36 rounded-full bg-surface/70" />
        <div className="h-8 w-28 rounded-full bg-surface/60" />
      </div>
    </div>
  );
}

export function ReleaseTable({
  releases = FALLBACK_RELEASES,
  isLoading = false,
  onDownload,
}: ReleaseTableProps) {
  const latestVersion = releases[0]?.version ?? FALLBACK_RELEASES[0].version;

  return (
    <GlassCard variant="tier-2" className="w-full rounded-2xl overflow-hidden text-left">
      <div className="px-5 sm:px-gutter-xl py-4 border-b border-outline/45 flex flex-wrap items-center justify-between gap-gutter-sm">
        <div>
          <h3 className="font-headline font-extrabold text-title-md text-on-surface tracking-[-0.015em]">
            Release Versions &amp; Changelog
          </h3>
          <p className="font-body font-semibold text-label-sm text-on-surface-variant">
            Official {latestVersion} stable installers and live GitHub release changelog
          </p>
        </div>

        <a
          href={GITHUB_RELEASES_URL}
          target="_blank"
          rel="noreferrer"
          className="font-body font-bold text-label-sm text-primary hover:underline"
        >
          View Releases on GitHub &rarr;
        </a>
      </div>

      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-outline/45 bg-surface/35 text-left">
              {TABLE_COLUMNS.map((heading) => (
                <th
                  key={heading}
                  className="py-3.5 px-gutter-lg font-headline font-bold text-label-sm text-on-surface uppercase tracking-wider"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline/40">
            {isLoading ? (
              <>
                <TableSkeletonRow />
                <TableSkeletonRow />
              </>
            ) : (
              releases.map((row) => (
                <tr
                  key={row.version}
                  className={row.isLatest ? 'bg-surface/60' : 'bg-surface/15'}
                >
                  <td className="py-4 px-gutter-lg whitespace-nowrap align-top">
                    <div className="inline-flex items-center gap-2">
                      <span className="font-mono font-bold text-title-md text-on-surface">
                        {row.version}
                      </span>
                      {row.isLatest && <LatestBadge />}
                    </div>
                  </td>

                  <td className="py-4 px-gutter-lg whitespace-nowrap align-top">
                    <div className="flex flex-col">
                      <span className="font-headline font-extrabold text-label-lg text-on-surface">
                        {row.name}
                      </span>
                      <span className="font-body font-semibold text-label-sm text-on-surface-variant">
                        {row.channel}
                      </span>
                    </div>
                  </td>

                  <td className="py-4 px-gutter-lg whitespace-nowrap align-top font-body font-semibold text-body-md text-on-surface-variant tabular-nums">
                    {row.date}
                  </td>

                  <td className="py-4 px-gutter-lg whitespace-nowrap align-top">
                    {row.windowsAsset ? (
                      <ActionButton
                        variant={row.isLatest ? 'primary' : 'glass'}
                        size="sm"
                        href={row.windowsAsset.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        icon={<MaterialIcon name="download" className="text-[15px]" />}
                        onClick={() => onDownload(row.windowsAsset!.name)}
                      >
                        Win (.exe) &bull; {row.windowsAsset.sizeMb}
                      </ActionButton>
                    ) : (
                      <span className="font-body font-medium text-label-sm text-on-surface-variant">
                        Not included
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-gutter-lg whitespace-nowrap align-top">
                    {row.androidAsset ? (
                      <ActionButton
                        variant="glass"
                        size="sm"
                        href={row.androidAsset.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        icon={<MaterialIcon name="android" className="text-[15px]" />}
                        onClick={() => onDownload(row.androidAsset!.name)}
                      >
                        APK &bull; {row.androidAsset.sizeMb}
                      </ActionButton>
                    ) : (
                      <span className="font-body font-medium text-label-sm text-on-surface-variant">
                        Not included
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-gutter-lg align-top font-body font-medium text-body-md text-on-surface-variant max-w-md">
                    {row.highlights}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="lg:hidden divide-y divide-outline/40">
        {isLoading ? (
          <>
            <MobileSkeletonCard />
            <MobileSkeletonCard />
          </>
        ) : (
          releases.map((row) => (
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
                    &bull; {row.name}
                  </span>
                  {row.isLatest && <LatestBadge compact />}
                </div>
                <span className="font-body font-semibold text-label-sm text-on-surface-variant tabular-nums">
                  {row.date}
                </span>
              </div>

              <p className="font-body font-medium text-body-md text-on-surface-variant">
                {row.highlights}
              </p>

              <ReleaseDownloadActions row={row} onDownload={onDownload} />
            </div>
          ))
        )}
      </div>
    </GlassCard>
  );
}
