import { WORKFLOW_STEPS } from '../../data/workflow';
import { GlassCard } from '../ui/GlassCard';
import { MaterialIcon } from '../ui/Icons';
import { SectionHeader } from '../ui/SectionHeader';

/**
 * Three-step overview explaining pairing, Malayalam speech capture, and desktop pasting.
 */
export function WorkflowSection() {
  return (
    <section
      id="workflow"
      aria-labelledby="workflow-heading"
      className="w-full py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-10 2xl:px-16"
    >
      <div className="w-full max-w-[1440px] 2xl:max-w-[1640px] mx-auto flex flex-col gap-gutter-xl">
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
    </section>
  );
}
