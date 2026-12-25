// [sections] Windows companion and ML-TT Karthika converter section using SplitSection

import { useState } from 'react';
import { MALAYALAM_SAMPLES } from '../../data';
import { useCopyFeedback } from '../../hooks';
import { SplitSection } from '../layout';
import {
  ActionButton,
  CheckList,
  GlassCard,
  MaterialIcon,
  SectionHeader,
  SegmentedTabs,
  type TabOption,
} from '../ui';

type OutputMode = 'unicode' | 'karthika';

const OUTPUT_MODE_TABS: TabOption<OutputMode>[] = [
  { id: 'unicode', label: 'Unicode' },
  { id: 'karthika', label: 'ML-TT Karthika' },
];

const SAMPLE_TABS: TabOption<string>[] = MALAYALAM_SAMPLES.map((sample) => ({
  id: sample.id,
  label: sample.title,
}));

const DESKTOP_BULLETS = [
  'One-click clipboard copy in Unicode or ML-TT Karthika encoding',
  'Searchable local-first transcript history stored on your device',
  'BYOK speech API key support with zero mandatory cloud subscription',
];

/**
 * Explains the Windows companion and live Unicode <-> ML-TT Karthika conversion for Word 2007.
 */
export function DesktopKarthikaSection() {
  const [selectedId, setSelectedId] = useState(MALAYALAM_SAMPLES[0].id);
  const [mode, setMode] = useState<OutputMode>('karthika');
  const { copiedKey, copy } = useCopyFeedback<'sample'>(1400);

  const item =
    MALAYALAM_SAMPLES.find((sample) => sample.id === selectedId) ??
    MALAYALAM_SAMPLES[0];

  return (
    <SplitSection
      id="desktop-app"
      ariaLabelledBy="desktop-heading"
      surface="iris"
      reverseOnDesktop
      primary={
        <div className="flex flex-col gap-gutter-lg text-left">
          <SectionHeader
            id="desktop-heading"
            align="left"
            badgeIcon="laptop_windows"
            badgeLabel="02 • Windows Companion & Font Bridge"
            title="Built for Unicode & Word 2007 Typists."
            subtitle="Government offices, DTP studios, and legal typists across Kerala still rely on legacy ML-TT Karthika documents. PatterSync converts spoken Malayalam into both standard Unicode and legacy ML-TT Karthika simultaneously—ready to paste with a single click."
          />
          <CheckList items={DESKTOP_BULLETS} accent="emerald" />
        </div>
      }
      secondary={
        <GlassCard
          variant="tier-2"
          className="rounded-2xl p-5 sm:p-8 lg:p-gutter-xl flex flex-col gap-gutter-lg text-left"
        >
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <SegmentedTabs
              variant="pill-group"
              ariaLabel="Sample Malayalam phrases"
              options={SAMPLE_TABS}
              value={selectedId}
              onChange={setSelectedId}
            />
            <SegmentedTabs
              variant="contained"
              ariaLabel="Output format"
              options={OUTPUT_MODE_TABS}
              value={mode}
              onChange={setMode}
            />
          </div>

          <GlassCard
            variant="tier-3"
            className="rounded-xl p-4 sm:p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex flex-col gap-1">
              <span className="font-body font-bold text-label-sm text-on-surface-variant">
                Malayalam Unicode
              </span>
              <p className="font-malayalam text-lg sm:text-malayalam-card leading-[1.75] py-0.5 text-on-surface">
                {item.unicode}
              </p>
            </div>

            <div className="pt-gutter-sm border-t border-surface/70 flex flex-col gap-1">
              <span className="font-body font-bold text-label-sm text-on-surface-variant">
                Legacy ML-TT Karthika Output (Microsoft Word 2007)
              </span>
              <code className="font-mono text-mono-sm text-primary break-words">
                {item.karthika}
              </code>
            </div>
          </GlassCard>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <span className="font-body font-semibold text-label-sm text-on-surface-variant">
              Stored locally on your Windows PC
            </span>
            <ActionButton
              variant="primary"
              size="md"
              fullWidthOnMobile
              icon={<MaterialIcon name="content_copy" className="text-[16px]" />}
              onClick={() =>
                copy(mode === 'unicode' ? item.unicode : item.karthika, 'sample')
              }
            >
              {copiedKey === 'sample'
                ? 'Copied!'
                : mode === 'unicode'
                  ? 'Copy Unicode'
                  : 'Copy ML-TT Karthika'}
            </ActionButton>
          </div>
        </GlassCard>
      }
    />
  );
}
