// [ui] Accessible mobile toggle switch with label and helper caption

import { memo } from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  ariaLabel?: string;
}

/**
 * Touch-friendly binary toggle switch row used in settings panels.
 */
export const ToggleSwitch = memo(function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
  ariaLabel,
}: ToggleSwitchProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0 flex-1 flex flex-col">
        <span className="font-body font-bold text-label-lg text-on-surface">{label}</span>
        {description && (
          <span className="font-body font-medium text-label-sm text-on-surface-variant">
            {description}
          </span>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel ?? label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-state-change ${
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
