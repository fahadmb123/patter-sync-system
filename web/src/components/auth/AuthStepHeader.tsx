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
 * Centered recovery-step header paired with top back navigation and step badge.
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
      <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 font-body font-bold text-label-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
        >
          <MaterialIcon name="arrow_back" className="text-[16px]" />
          <span>{backLabel}</span>
        </button>

        <span className="px-2.5 py-1 rounded-full auth-pill-input font-mono text-mono-sm text-primary">
          Step {step} of 3
        </span>
      </div>

      <div className="flex flex-col items-center text-center gap-1 pt-1">
        <h3 className="font-headline font-black text-headline-lg text-on-surface tracking-[-0.025em]">
          {title}
        </h3>
        <p className="font-body font-medium text-body-md text-on-surface-variant text-pretty max-w-sm">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
