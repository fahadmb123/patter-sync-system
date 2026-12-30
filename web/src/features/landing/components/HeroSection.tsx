import { Container, Section } from '../../../shared/components/layout';
import { ActionButton, GlassCard, MaterialIcon, WindowsIcon } from '../../../shared/components/ui';
import { HERO_METRICS, LATEST_ARTIFACTS } from '../data';
import { DesktopPreviewCard } from './DesktopPreviewCard';

interface HeroSectionProps {
  downloadNote: string | null;
  onDownload: (artifact: string) => void;
}

export function HeroSection({ downloadNote, onDownload }: HeroSectionProps) {
  return (
    <Section
      surface="grid-top"
      spacing="hero"
      containerClassName="flex flex-col items-center text-center gap-gutter-lg sm:gap-gutter-xl"
    >
      <div className="flex flex-col items-center gap-gutter-md max-w-4xl 2xl:max-w-5xl">
        <h1 className="font-headline font-black text-3xl sm:text-5xl md:text-display-xl 2xl:text-[72px] 2xl:leading-[1.08] tracking-[-0.03em] text-on-surface text-balance">
          Speak Malayalam on Phone. Paste Instantly on Windows.
        </h1>
        <p className="font-body font-semibold text-base sm:text-body-lg 2xl:text-xl text-on-surface-variant max-w-2xl 2xl:max-w-3xl text-pretty">
          PatterSync turns your Android phone into a live speech-to-text microphone for your Windows PC—supporting both modern Malayalam Unicode and legacy ML-TT Karthika for Word 2007.
        </p>
      </div>

      <div id="download" className="w-full sm:w-auto flex flex-col items-center gap-gutter-md">
        <div className="w-full sm:w-auto flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-gutter-md">
          <ActionButton
            variant="primary"
            size="lg"
            fullWidthOnMobile
            href={LATEST_ARTIFACTS.windows.downloadUrl}
            target="_blank"
            rel="noreferrer"
            icon={<WindowsIcon className="w-4 h-4 shrink-0" />}
            onClick={() => onDownload(LATEST_ARTIFACTS.windows.artifact)}
          >
            Download for Windows (.exe)
          </ActionButton>

          <ActionButton
            variant="glass"
            size="lg"
            fullWidthOnMobile
            href={LATEST_ARTIFACTS.android.downloadUrl}
            target="_blank"
            rel="noreferrer"
            icon={<MaterialIcon name="android" className="text-[18px] shrink-0" />}
            onClick={() => onDownload(LATEST_ARTIFACTS.android.artifact)}
          >
            Download for Android (.apk)
          </ActionButton>
        </div>

        <p className="font-body font-semibold text-label-sm text-on-surface-variant tabular-nums">
          {downloadNote
            ? `Preparing ${downloadNote} via GitHub Releases`
            : 'Free Forever • Zero Cloud Lock-in • Windows & Android • v1.0.0'}
        </p>
      </div>

      <a
        href="#releases"
        className="inline-flex flex-wrap items-center justify-center gap-gutter-sm px-4 sm:px-gutter-lg py-2.5 rounded-full glass-tier-3 text-on-surface hover:bg-surface/80 transition-colors duration-state-change"
      >
        <span className="font-body font-bold text-label-sm">
          Windows v1.0.0 &amp; Android v1.0.0 &bull; View Full Release Details
        </span>
        <MaterialIcon name="arrow_downward" className="text-[16px] text-primary" />
      </a>

      <DesktopPreviewCard />

      <Container width="preview" className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-md">
        {HERO_METRICS.map((metric) => (
          <GlassCard
            key={metric.value}
            variant="tier-2"
            className="rounded-xl px-gutter-lg py-gutter-md flex flex-col items-center gap-1"
          >
            <span className="font-headline font-black text-headline-md tracking-[-0.02em] text-on-surface">
              {metric.value}
            </span>
            <span className="font-body font-semibold text-label-sm text-on-surface-variant">
              {metric.caption}
            </span>
          </GlassCard>
        ))}
      </Container>
    </Section>
  );
}
