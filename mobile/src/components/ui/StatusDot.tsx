// [ui] Shared connection status dot indicator (emerald live glow vs muted offline)

import { memo } from 'react';

interface StatusDotProps {
  connected: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Compact circular live/offline indicator reused across header and sidebar connection cards.
 */
export const StatusDot = memo(function StatusDot({
  connected,
  size = 'sm',
  className = '',
}: StatusDotProps) {
  const sizeClass = size === 'md' ? 'w-2.5 h-2.5' : 'w-2 h-2';
  const toneClass = connected ? 'bg-emerald emerald-glow' : 'bg-outline';

  return (
    <span
      className={`${sizeClass} rounded-full shrink-0 ${toneClass} ${className}`.trim()}
      aria-hidden="true"
    />
  );
});
