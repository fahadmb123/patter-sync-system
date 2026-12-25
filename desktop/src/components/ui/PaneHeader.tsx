// [ui] Shared glass pane header row reused across LiveWorkspace panes and Settings panels

import { memo, type ReactNode } from 'react';

interface PaneHeaderProps {
  title: string;
  badge?: ReactNode;
  actions?: ReactNode;
  withDivider?: boolean;
}

/**
 * Concise pane/card heading with optional status tag and right controls (no body description).
 */
export const PaneHeader = memo(function PaneHeader({
  title,
  badge,
  actions,
  withDivider = false,
}: PaneHeaderProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 ${
        withDivider ? 'border-b border-surface/75 pb-3' : ''
      }`.trim()}
    >
      <div className="inline-flex items-center gap-2.5 min-w-0">
        <h2 className="font-headline text-title-md 2xl:text-lg text-on-surface truncate">
          {title}
        </h2>
        {badge}
      </div>
      {actions && <div className="flex items-center gap-1.5 shrink-0">{actions}</div>}
    </div>
  );
});
