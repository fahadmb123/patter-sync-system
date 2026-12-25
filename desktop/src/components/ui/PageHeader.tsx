// [ui] Clean top-of-page header bar reused across Live Relay, History, and Settings (no subtitle copy)

import { memo, type ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  badge?: ReactNode;
  actions?: ReactNode;
}

/**
 * Shared title-only workspace header bar keeping screens clean and uncluttered.
 */
export const PageHeader = memo(function PageHeader({
  title,
  badge,
  actions,
}: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 sm:gap-gutter-md">
      <div className="flex items-center gap-3 min-w-0">
        <h1 className="font-headline font-bold text-2xl xl:text-headline-lg 2xl:text-[36px] 2xl:leading-[42px] text-on-surface tracking-tight">
          {title}
        </h1>
        {badge}
      </div>

      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </header>
  );
});
