import { useState } from 'react';
import {
  ActionButton,
  GlassCard,
  MaterialIcon,
  SegmentedTabs,
  type TabOption,
} from '../../../shared/components/ui';
import { useCopyFeedback } from '../../../shared/hooks';
import { MALAYALAM_SAMPLES } from '../data';

type OutputMode = 'unicode' | 'karthika';

const OUTPUT_MODE_TABS: TabOption<OutputMode>[] = [
  { id: 'unicode', label: 'Unicode' },
  { id: 'karthika', label: 'ML-TT Karthika' },
];

const SAMPLE_TABS: TabOption<string>[] = MALAYALAM_SAMPLES.map((sample) => ({
  id: sample.id,
  label: sample.title,
}));

export function DesktopKarthikaSection() {
  const [selectedId, setSelectedId] = useState(MALAYALAM_SAMPLES[0].id);
  const [mode, setMode] = useState<OutputMode>('karthika');
  const { copiedKey, copy } = useCopyFeedback<'sample'>(1400);

  const item =
    MALAYALAM_SAMPLES.find((sample) => sample.id === selectedId) ??
    MALAYALAM_SAMPLES[0];

  return (
    <section id="desktop-app" className="frame duo">
      <div>
        <span className="kicker">Windows desktop</span>
        <h2>One transcript.<br />Two formats.</h2>
        <p>Use Unicode for modern apps or ML-TT Karthika for Word 2007. Choose a sample and copy it in either format.</p>
        <p>Search your history on your device and use your own speech API key without a subscription.</p>
      </div>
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
                ML-TT Karthika
              </span>
              <code className="font-mono text-mono-sm text-primary break-words">
                {item.karthika}
              </code>
            </div>
          </GlassCard>

          <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-gutter-sm">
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
    </section>
  );
}
