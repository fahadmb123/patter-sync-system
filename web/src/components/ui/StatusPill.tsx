// [ui] Reusable status indicator pill with optional pulse dot

import { GlassCard } from './GlassCard';

export type StatusTone = 'emerald' | 'primary';

interface StatusPillProps {
  label: string;
  tone?: StatusTone;
  pulse?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Compact glass status pill or emerald confirmation badge.
 */
export function StatusPill({
  label,
  tone = 'emerald',
  pulse = false,
  compact = false,
  className = '',
}: StatusPillProps) {
  const dotClass =
    tone === 'emerald' ? 'bg-emerald emerald-glow' : 'bg-primary';
  const dotSize = compact ? 'w-1.5 h-1.5' : 'w-2 h-2';

  return (
    <GlassCard
      variant="tier-3"
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full shrink-0 ${className}`.trim()}
    >
      <span
        className={`${dotSize} rounded-full shrink-0 ${dotClass} ${
          pulse ? 'animate-pulse' : ''
        }`.trim()}
        aria-hidden="true"
      />
      <span className="font-body font-bold text-label-sm text-on-surface">
        {label}
      </span>
    </GlassCard>
  );
}
