// [ui] Reusable PatterSync logo lockup shared across desktop sidebar and auth panel

import { memo } from 'react';
import { BrandMarkIcon } from './Icons';

interface BrandLogoProps {
  collapsed?: boolean;
  subtitle?: string;
  className?: string;
}

/**
 * Displays the sapphire waveform mark with PatterSync wordmark and optional desktop caption.
 */
export const BrandLogo = memo(function BrandLogo({
  collapsed = false,
  subtitle,
  className = '',
}: BrandLogoProps) {
  return (
    <div className={`inline-flex items-center gap-gutter-sm min-w-0 ${className}`.trim()}>
      <span className="inline-flex items-center justify-center w-9 h-9 rounded-md btn-sapphire bg-primary text-on-primary shrink-0">
        <BrandMarkIcon className="w-4 h-4" />
      </span>
      {!collapsed && (
        <div className="flex flex-col min-w-0 leading-tight">
          <span className="font-headline font-bold text-title-md text-on-surface tracking-tight truncate">
            PatterSync
          </span>
          {subtitle && (
            <span className="font-body text-[11px] font-medium text-on-surface-variant truncate">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
});
