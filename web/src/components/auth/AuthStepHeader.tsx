// [auth] Shared header for forgot-password, email verification, and password reset steps

import { MaterialIcon } from '../ui';

interface AuthStepHeaderProps {
  step: 1 | 2 | 3;
  title: string;
  subtitle: string;
  backLabel: string;
  onBack: () => void;
}

/**
 * Displays back navigation, recovery progress step badge, heading, and instruction copy.
 */
export function AuthStepHeader({
  step,
  title,
  subtitle,
  backLabel,
  onBack,
}: AuthStepHeaderProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 font-body font-bold text-label-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
        >
          <MaterialIcon name="arrow_back" className="text-[16px]" />
          <span>{backLabel}</span>
        </button>

        <span className="px-2.5 py-1 rounded-full glass-tier-3 font-mono text-mono-sm text-primary">
          Step {step} of 3
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="font-headline font-black text-headline-md text-on-surface tracking-[-0.02em]">
          {title}
        </h3>
        <p className="font-body font-medium text-body-md text-on-surface-variant text-pretty">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
