import { LATEST_ARTIFACTS } from '../../data/releases';
import { SITE_LINKS } from '../../data/site';
import { ActionButton } from '../ui/ActionButton';

interface CtaBannerSectionProps {
  onDownload: (artifact: string) => void;
}

/**
 * Full-width sapphire-gradient call-to-action banner before the Release Center.
 */
export function CtaBannerSection({ onDownload }: CtaBannerSectionProps) {
  return (
    <section className="w-full max-w-[1440px] 2xl:max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 pt-gutter-md">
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
            onClick={() => onDownload(LATEST_ARTIFACTS.windows.artifact)}
          >
            Download for Windows
          </ActionButton>

          <ActionButton
            variant="banner-outline"
            size="lg"
            fullWidthOnMobile
            href={SITE_LINKS.github}
            target="_blank"
            rel="noreferrer"
          >
            View on GitHub
          </ActionButton>
        </div>
      </div>
    </section>
  );
}
