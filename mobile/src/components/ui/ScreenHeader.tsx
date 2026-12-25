// [ui] Shared top-of-screen heading + subtitle + optional right action slot

import { memo, type ReactNode } from 'react';

interface ScreenHeaderProps {
  title: string;
  subtitle: string;
  rightAction?: ReactNode;
}

/**
 * Consistent headline banner reused across mobile pairing and history screens.
 */
export const ScreenHeader = memo(function ScreenHeader({
  title,
  subtitle,
  rightAction,
}: ScreenHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3 pt-1">
      <div className="flex flex-col min-w-0">
        <h1 className="font-headline font-black text-headline-lg text-on-surface tracking-[-0.025em]">
          {title}
        </h1>
        <p className="font-body font-semibold text-label-sm text-on-surface-variant">
          {subtitle}
        </p>
      </div>
      {rightAction}
    </div>
  );
});
