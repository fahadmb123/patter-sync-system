// [ui] Compact glass status badge with optional live pulse dot

import { memo } from 'react';

export type StatusTone = 'emerald' | 'primary' | 'muted';

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  pulse?: boolean;
  className?: string;
}

const DOT_CLASSES: Record<StatusTone, string> = {
  emerald: 'bg-emerald emerald-glow',
  primary: 'bg-primary',
  muted: 'bg-outline',
};

/**
 * Reusable live status pill used for relay activity, encoding state, and device link indicators.
 */
export const StatusBadge = memo(function StatusBadge({
  label,
  tone = 'emerald',
  pulse = false,
  className = '',
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full glass-tier-3 shrink-0 ${className}`.trim()}
    >
      <span
        className={`w-2 h-2 rounded-full shrink-0 ${DOT_CLASSES[tone]} ${
          pulse ? 'animate-pulse' : ''
        }`.trim()}
        aria-hidden="true"
      />
      <span className="font-body text-label-sm font-medium text-on-surface whitespace-nowrap">
        {label}
      </span>
    </span>
  );
});
