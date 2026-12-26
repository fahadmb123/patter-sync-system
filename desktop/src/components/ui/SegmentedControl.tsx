// [ui] Animated segmented pill selector with spring sliding indicator

import { m } from 'framer-motion';
import { useId } from 'react';

export interface SegmentOption<T extends string> {
  id: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  fullWidth?: boolean;
}

/**
 * Shared accessible segmented tab control with Framer Motion spring pill indicator.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  fullWidth = false,
}: SegmentedControlProps<T>) {
  const groupId = useId();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`${
        fullWidth ? 'flex w-full' : 'inline-flex max-w-full overflow-x-auto no-scrollbar'
      } items-center p-1 rounded-full glass-tier-3 gap-0.5 sm:gap-1`}
    >
      {options.map((option) => {
        const active = value === option.id;
        return (
          <button
            key={option.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(option.id)}
            className={`relative ${
              fullWidth ? 'flex-1' : 'shrink-0'
            } px-2.5 sm:px-3.5 py-1.5 rounded-full font-body font-semibold text-xs sm:text-label-sm whitespace-nowrap transition-colors duration-state-change ${
              active
                ? 'text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {active && (
              <m.span
                layoutId={`segment-${groupId}`}
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-full btn-sapphire bg-primary"
              />
            )}
            <span className="relative z-10">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
