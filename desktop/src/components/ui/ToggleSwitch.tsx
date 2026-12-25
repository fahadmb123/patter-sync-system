// [ui] Spring-animated binary switch control shared across workspace and settings

import { m } from 'framer-motion';
import { memo } from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  compact?: boolean;
}

/**
 * Standard pill switch with spring knob translation matching Fluent Bloom styling.
 */
export const ToggleSwitch = memo(function ToggleSwitch({
  checked,
  onChange,
  label,
  compact = false,
}: ToggleSwitchProps) {
  return (
    <div className={`flex items-center justify-between ${compact ? 'gap-2.5' : 'gap-gutter-lg'}`}>
      <span
        className={
          compact
            ? 'font-body font-semibold text-label-sm text-on-surface'
            : 'font-headline text-title-md text-on-surface'
        }
      >
        {label}
      </span>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
          checked ? 'bg-primary' : 'bg-outline'
        }`}
      >
        <m.span
          animate={{ x: checked ? 20 : 0 }}
          transition={{ type: 'spring', stiffness: 460, damping: 32 }}
          className="pointer-events-none inline-block h-5 w-5 rounded-full bg-surface shadow-sm will-change-transform"
        />
      </button>
    </div>
  );
});
