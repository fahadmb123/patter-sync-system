// [ui] Reusable PatterSync logo lockup shared across desktop sidebar and auth panel

import { memo } from 'react';
import { BrandMarkIcon } from './Icons';

interface BrandLogoProps {
  collapsed?: boolean;
  size?: 'md' | 'lg';
  subtitle?: string;
  className?: string;
}

/**
 * Displays the sapphire waveform mark with PatterSync wordmark and optional desktop caption.
 */
export const BrandLogo = memo(function BrandLogo({
  collapsed = false,
  size = 'md',
  subtitle,
  className = '',
}: BrandLogoProps) {
  const isLarge = size === 'lg';

  return (
    <div
      className={`inline-flex items-center min-w-0 ${
        isLarge ? 'gap-2.5 sm:gap-3.5 2xl:gap-4 py-0.5' : 'gap-gutter-sm'
      } ${className}`.trim()}
    >
      <span
        className={`inline-flex items-center justify-center btn-sapphire bg-primary text-on-primary shrink-0 ${
          isLarge
            ? 'w-9 h-9 sm:w-11 sm:h-11 2xl:w-12 2xl:h-12 rounded-full'
            : 'w-9 h-9 rounded-md'
        }`}
      >
        <BrandMarkIcon className={isLarge ? 'w-4 h-4 sm:w-5 sm:h-5 2xl:w-6 2xl:h-6' : 'w-4 h-4'} />
      </span>
      {!collapsed && (
        <div className="flex flex-col min-w-0 leading-tight">
          <span
            className={`font-headline font-bold text-on-surface tracking-tight truncate ${
              isLarge
                ? 'text-[19px] sm:text-[25px] 2xl:text-[28px] leading-none'
                : 'text-title-md'
            }`}
          >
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
