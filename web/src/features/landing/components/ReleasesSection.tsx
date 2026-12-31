import {
  buildReleaseCards,
  FALLBACK_RELEASES,
  GITHUB_RELEASES_URL,
  type ParsedRelease,
} from '../../../config/releases';
import { Section } from '../../../shared/components/layout';
import {
  ActionButton,
  CheckList,
  GlassCard,
  MaterialIcon,
  SectionHeader,
  StatusPill,
} from '../../../shared/components/ui';
import { ReleaseTable } from './ReleaseTable';

interface ReleasesSectionProps {
  releases?: ParsedRelease[];
  latestRelease?: ParsedRelease;
  isLoading?: boolean;
  onDownload: (artifact: string) => void;
}

function ReleaseCardSkeleton({ variant }: { variant: 'windows' | 'android' }) {
  return (
    <GlassCard
      as="article"
      variant={variant}
      className="rounded-2xl sm:rounded-[32px] p-5 sm:p-8 lg:p-card-pad lg:min-h-[420px] flex flex-col justify-between gap-gutter-lg animate-pulse"
    >
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-12 h-12 rounded-2xl bg-surface/70" />
            <div className="flex flex-col gap-2">
              <div className="h-5 w-40 rounded-lg bg-surface/70" />
              <div className="h-3.5 w-32 rounded-lg bg-surface/55" />
            </div>
          </div>
          <div className="h-7 w-28 rounded-full bg-surface/70" />
        </div>

        <div className="rounded-2xl p-gutter-md bg-surface/50 grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          {[0, 1, 2].map((cell) => (
            <div key={cell} className="flex flex-col gap-1.5">
              <div className="h-3 w-16 rounded bg-surface/65" />
              <div className="h-4 w-24 rounded bg-surface/80" />
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5">
          {[0, 1, 2].map((line) => (
            <div key={line} className="h-4 w-full rounded bg-surface/55" />
          ))}
        </div>
      </div>

      <div className="pt-gutter-md border-t border-surface/80 flex items-center justify-between gap-gutter-md">
        <div className="h-12 w-56 rounded-full bg-surface/75" />
        <div className="h-4 w-28 rounded bg-surface/60" />
      </div>
    </GlassCard>
  );
}

export function ReleasesSection({
  releases = FALLBACK_RELEASES,
  latestRelease = FALLBACK_RELEASES[0],
  isLoading = false,
  onDownload,
}: ReleasesSectionProps) {
  const releaseCards = buildReleaseCards(latestRelease);

  return (
    <Section
      id="releases"
      ariaLabelledBy="releases-heading"
      surface="grid-bottom"
    >
      <div className="flex flex-col gap-gutter-xl">
        <SectionHeader
          id="releases-heading"
          align="center"
          badgeIcon="deployed_code"
          badgeLabel="Desktop & Android Releases"
          title={`Download Latest PatterSync ${latestRelease.version}.`}
          subtitle="Download the latest stable builds for Windows and Android, and review live GitHub Releases below."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg xl:gap-gutter-xl text-left">
          {isLoading
            ? (
              <>
                <ReleaseCardSkeleton variant="windows" />
                <ReleaseCardSkeleton variant="android" />
              </>
              )
            : releaseCards.map((data) => {
                const specs = [
                  { label: 'Compatibility', value: data.compatibility },
                  { label: 'File Size', value: data.fileSize },
                  { label: 'Released', value: data.releaseDate },
                ];

                return (
                  <GlassCard
                    key={data.key}
                    as="article"
                    variant={data.cardVariant}
                    className="rounded-2xl sm:rounded-[32px] p-5 sm:p-8 lg:p-card-pad lg:min-h-[420px] flex flex-col justify-between gap-gutter-lg"
                  >
                    <div className="flex flex-col gap-gutter-lg">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-sm sm:gap-gutter-md">
                        <div className="inline-flex items-center gap-gutter-md">
                          <span className="inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-2xl btn-sapphire bg-primary text-on-primary shrink-0">
                            <MaterialIcon name={data.icon} className="text-[22px] sm:text-[24px]" />
                          </span>
                          <div className="flex flex-col">
                            <h3 className="font-headline font-extrabold text-headline-md text-on-surface tracking-[-0.015em]">
                              {data.platform}
                            </h3>
                            <p className="font-body font-semibold text-body-md text-on-surface-variant">
                              {data.subtitle}
                            </p>
                          </div>
                        </div>

                        <StatusPill
                          label={`${data.version} • ${data.status}`}
                          tone="emerald"
                          className="self-start px-3.5 py-1.5"
                        />
                      </div>

                      <GlassCard
                        variant="tier-3"
                        className="rounded-2xl p-gutter-md grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm sm:gap-gutter-md"
                      >
                        {specs.map((spec) => (
                          <div key={spec.label} className="flex flex-col gap-0.5">
                            <span className="font-body font-bold text-label-sm text-on-surface-variant">
                              {spec.label}
                            </span>
                            <span className="font-body font-bold text-label-lg text-on-surface tabular-nums">
                              {spec.value}
                            </span>
                          </div>
                        ))}
                      </GlassCard>

                      <CheckList items={data.highlights} accent="primary" />
                    </div>

                    <div className="pt-gutter-md border-t border-surface/80 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm sm:gap-gutter-md">
                      <ActionButton
                        variant="primary"
                        size="lg"
                        fullWidthOnMobile
                        href={data.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        icon={<MaterialIcon name="download" className="text-[18px]" />}
                        onClick={() => onDownload(data.artifact)}
                        className="py-3.5"
                      >
                        {data.downloadLabel}
                      </ActionButton>

                      <a
                        href={GITHUB_RELEASES_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="text-center font-body font-bold text-label-lg text-primary hover:underline"
                      >
                        GitHub Releases &rarr;
                      </a>
                    </div>
                  </GlassCard>
                );
              })}
        </div>

        <ReleaseTable releases={releases} isLoading={isLoading} onDownload={onDownload} />
      </div>
    </Section>
  );
}
