// [sections] Bottom Release Center with latest Windows/Android square cards and table

import { LATEST_RELEASE_CARDS, SITE_LINKS } from '../../data';
import { Section } from '../layout';
import {
  ActionButton,
  CheckList,
  GlassCard,
  MaterialIcon,
  SectionHeader,
  StatusPill,
} from '../ui';
import { ReleaseTable } from './ReleaseTable';

interface ReleasesSectionProps {
  onDownload: (artifact: string) => void;
}

/**
 * Bottom Release Center over the architectural square grid with latest Windows/Android cards and release table.
 */
export function ReleasesSection({ onDownload }: ReleasesSectionProps) {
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
          title="Download Latest PatterSync v1.0.0."
          subtitle="Download the latest stable builds for Windows and Android, and review earlier release milestones below."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg xl:gap-gutter-xl text-left">
          {LATEST_RELEASE_CARDS.map((data) => {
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
                    icon={<MaterialIcon name="download" className="text-[18px]" />}
                    onClick={() => onDownload(data.artifact)}
                    className="py-3.5"
                  >
                    {data.downloadLabel}
                  </ActionButton>

                  <a
                    href={SITE_LINKS.releases}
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

        <ReleaseTable onDownload={onDownload} />
      </div>
    </Section>
  );
}
