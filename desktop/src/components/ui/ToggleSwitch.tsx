// [ui] Accessible binary switch control shared across desktop LiveWorkspace and Settings

import { memo } from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  compact?: boolean;
}

/**
 * Standard pill switch matching Fluent Bloom surface aesthetics.
 */
export const ToggleSwitch = memo(function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
  compact = false,
}: ToggleSwitchProps) {
  return (
    <div className={`flex items-center justify-between ${compact ? 'gap-2.5' : 'gap-gutter-lg'}`}>
      <div className="flex flex-col min-w-0">
        <span
          className={
            compact
              ? 'font-body font-semibold text-label-sm text-on-surface'
              : 'font-headline text-title-md text-on-surface'
          }
        >
          {label}
        </span>
        {description && (
          <span className="font-body text-body-md text-on-surface-variant">
            {description}
          </span>
        )}
      </div>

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
        <span
          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-surface shadow-sm transition-transform duration-state-change ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
});
