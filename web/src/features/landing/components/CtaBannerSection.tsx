import {
  FALLBACK_RELEASES,
  FALLBACK_WINDOWS_ASSET,
  GITHUB_REPO_URL,
  type ParsedRelease,
} from '../../../config/releases';
import { Section } from '../../../shared/components/layout';
import { ActionButton } from '../../../shared/components/ui';

interface CtaBannerSectionProps {
  latestRelease?: ParsedRelease;
  onDownload: (artifact: string) => void;
}

export function CtaBannerSection({
  latestRelease = FALLBACK_RELEASES[0],
  onDownload,
}: CtaBannerSectionProps) {
  const winAsset = latestRelease.windowsAsset ?? FALLBACK_WINDOWS_ASSET;
  return (
    <Section spacing="compact">
      <div className="rounded-2xl bg-banner-sapphire p-6 sm:p-card-pad md:p-section text-center flex flex-col items-center gap-gutter-lg text-on-primary">
        <span className="inline-flex items-center gap-gutter-xs px-3.5 py-1 rounded-full bg-surface/15 border border-surface/25 font-body font-bold text-label-sm text-on-primary">
          Privacy-First &bull; Open Source
        </span>

        <h2 className="font-headline font-black text-2xl sm:text-display-lg-mobile md:text-display-lg 2xl:text-[52px] 2xl:leading-[1.12] tracking-[-0.025em] text-on-primary max-w-3xl text-balance">
          Ready to Type Malayalam at the Speed of Speech?
        </h2>

        <p className="font-body font-semibold text-base sm:text-body-lg 2xl:text-xl text-on-primary/90 max-w-2xl text-pretty">
          Download the Windows companion and Android mic client, pair them in seconds, and keep every transcript stored privately on your own hardware.
        </p>

        <div className="w-full sm:w-auto flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-gutter-md pt-gutter-xs">
          <ActionButton
            variant="surface"
            size="lg"
            fullWidthOnMobile
            href={winAsset.downloadUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => onDownload(winAsset.name)}
          >
            Download for Windows
          </ActionButton>

          <ActionButton
            variant="banner-outline"
            size="lg"
            fullWidthOnMobile
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
          >
            View on GitHub
          </ActionButton>
        </div>
      </div>
    </Section>
  );
}
