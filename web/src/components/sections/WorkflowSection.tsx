// [sections] Three-step cross-device workflow section using shared Section layout

import { WORKFLOW_STEPS } from '../../data';
import { Section } from '../layout';
import { GlassCard, MaterialIcon, SectionHeader } from '../ui';

/**
 * Three-step overview explaining pairing, Malayalam speech capture, and desktop pasting.
 */
export function WorkflowSection() {
  return (
    <Section id="workflow" ariaLabelledBy="workflow-heading">
      <div className="flex flex-col gap-gutter-xl">
        <SectionHeader
          id="workflow-heading"
          align="center"
          badgeLabel="03 • How PatterSync Works"
          title="Three Steps from Voice to Ready Document."
          subtitle="A calm, zero-clutter pipeline engineered to move your words from Android to Windows without cloud bloat."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg text-left">
          {WORKFLOW_STEPS.map((step) => (
            <GlassCard
              key={step.number}
              as="article"
              variant="tier-2"
              className="rounded-2xl p-6 sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-full btn-sapphire bg-primary text-on-primary">
                  <MaterialIcon name={step.icon} className="text-[20px]" />
                </span>
                <span className="font-headline font-extrabold text-headline-md text-primary/80 tabular-nums">
                  {step.number}
                </span>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-headline font-extrabold text-headline-md text-on-surface tracking-[-0.015em]">
                  {step.title}
                </h3>
                <p className="font-body font-medium text-body-md text-on-surface-variant">
                  {step.description}
                </p>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </Section>
  );
}
