import { useState } from 'react';
import { MALAYALAM_SAMPLES } from '../../data/samples';
import { useCopyFeedback } from '../../hooks/useCopyFeedback';
import { ActionButton } from '../ui/ActionButton';
import { GlassCard } from '../ui/GlassCard';
import { BrandMarkIcon, MaterialIcon } from '../ui/Icons';

/**
 * Interactive liquid-glass desktop workspace preview showcasing Live, History, and ML-TT Karthika copy.
 */
export function DesktopPreviewCard() {
  const [sampleIndex, setSampleIndex] = useState(0);
  const [showKarthika, setShowKarthika] = useState(false);
  const { copiedKey, copy } = useCopyFeedback<'unicode' | 'karthika'>();

  const sample = MALAYALAM_SAMPLES[sampleIndex];

  return (
    <GlassCard
      as="section"
      variant="tier-2"
      aria-label="PatterSync Desktop Preview"
      className="w-full max-w-5xl 2xl:max-w-6xl mt-gutter-sm sm:mt-gutter-md rounded-xl p-3 sm:p-gutter-md flex flex-col md:flex-row gap-gutter-md text-left"
    >
      <GlassCard
        variant="tier-1"
        className="w-full md:w-52 shrink-0 rounded-lg p-3.5 sm:p-gutter-md flex flex-col justify-between gap-gutter-md sm:gap-gutter-lg"
      >
        <div className="flex flex-col gap-gutter-md sm:gap-gutter-lg">
          <div className="inline-flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full btn-sapphire bg-primary text-on-primary">
              <BrandMarkIcon className="w-3.5 h-3.5" />
            </span>
            <span className="font-headline font-extrabold text-label-lg text-on-surface">
              PatterSync
            </span>
          </div>

          <div className="flex md:flex-col gap-gutter-xs overflow-x-auto pb-0.5 md:pb-0">
            <button
              type="button"
              onClick={() => setSampleIndex(0)}
              className={`flex items-center gap-gutter-sm px-3 py-2 rounded-DEFAULT whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                sampleIndex === 0
                  ? 'bg-surface/[0.72] text-primary border border-surface/85'
                  : 'text-on-surface-variant hover:bg-surface/40'
              }`}
            >
              <MaterialIcon name="mic" className="text-[16px]" />
              <span className="font-body font-bold text-label-sm">Live</span>
            </button>

            <button
              type="button"
              onClick={() => setSampleIndex(1)}
              className={`flex items-center gap-gutter-sm px-3 py-2 rounded-DEFAULT whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                sampleIndex === 1
                  ? 'bg-surface/[0.72] text-primary border border-surface/85'
                  : 'text-on-surface-variant hover:bg-surface/40'
              }`}
            >
              <MaterialIcon name="schedule" className="text-[16px]" />
              <span className="font-body font-bold text-label-sm">History</span>
            </button>

            <button
              type="button"
              onClick={() => setShowKarthika((prev) => !prev)}
              className="flex items-center gap-gutter-sm px-3 py-2 rounded-DEFAULT whitespace-nowrap shrink-0 text-on-surface-variant hover:bg-surface/40 transition-colors duration-state-change"
            >
              <MaterialIcon name="tune" className="text-[16px]" />
              <span className="font-body font-bold text-label-sm">ML-TT Preview</span>
            </button>
          </div>
        </div>

        <GlassCard variant="tier-3" className="rounded-DEFAULT px-2.5 py-2 flex items-center gap-gutter-xs">
          <span className="w-2 h-2 rounded-full bg-emerald emerald-glow shrink-0" aria-hidden="true" />
          <span className="font-body font-bold text-label-sm text-on-surface">Phone Live</span>
        </GlassCard>
      </GlassCard>

      <GlassCard
        variant="tier-2"
        className="flex-1 rounded-lg p-4 sm:p-6 lg:p-gutter-xl flex flex-col justify-between gap-gutter-lg"
      >
        <div className="flex items-center justify-between gap-gutter-md">
          <span className="font-headline font-extrabold text-title-md text-on-surface">
            {sample.title}
          </span>
          <GlassCard variant="tier-3" className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
            <span className="font-body font-bold text-label-sm text-on-surface">Listening</span>
          </GlassCard>
        </div>

        <div className="py-gutter-sm flex flex-col gap-gutter-sm">
          <p className="font-malayalam text-2xl sm:text-3xl lg:text-malayalam-hero leading-[1.75] py-1 text-on-surface text-pretty">
            {sample.unicode}
          </p>

          {showKarthika && (
            <code className="font-mono text-mono-sm text-on-surface-variant glass-tier-3 px-3 py-2 rounded-DEFAULT break-words">
              {sample.karthika}
            </code>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-gutter-sm">
          <ActionButton
            variant="glass"
            size="md"
            fullWidthOnMobile
            icon={<MaterialIcon name="content_copy" className="text-[16px]" />}
            onClick={() => copy(sample.unicode, 'unicode')}
          >
            {copiedKey === 'unicode' ? 'Copied Unicode' : 'Copy Unicode'}
          </ActionButton>

          <ActionButton
            variant="primary"
            size="md"
            fullWidthOnMobile
            icon={<MaterialIcon name="content_copy" className="text-[16px]" />}
            onClick={() => copy(sample.karthika, 'karthika')}
          >
            {copiedKey === 'karthika' ? 'Copied ML-TT' : 'Copy ML-TT Karthika'}
          </ActionButton>
        </div>
      </GlassCard>
    </GlassCard>
  );
}
