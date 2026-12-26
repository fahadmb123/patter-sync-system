// [workspace] Reusable glassmorphic transcription output pane shared by Unicode and Karthika views

import { m } from 'framer-motion';
import { memo, type ReactNode } from 'react';
import { GlassCard, PaneHeader } from '../ui';

interface LivePaneCardProps {
  title: string;
  badge?: ReactNode;
  headerActions?: ReactNode;
  footerLeft: ReactNode;
  footerActions: ReactNode;
  ariaLabel: string;
  className?: string;
  children: ReactNode;
}

/**
 * Unified pane shell eliminating duplicate header/body/footer layout between LiveWorkspace cards.
 */
export const LivePaneCard = memo(function LivePaneCard({
  title,
  badge,
  headerActions,
  footerLeft,
  footerActions,
  ariaLabel,
  className = '',
  children,
}: LivePaneCardProps) {
  return (
    <m.div
      layout
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={`min-w-0 ${className}`.trim()}
    >
      <GlassCard
        as="section"
        variant="tier-2"
        aria-label={ariaLabel}
        className="h-full rounded-xl p-4 sm:p-5 xl:p-6 2xl:p-7 flex flex-col justify-between gap-3 sm:gap-4 min-h-[180px] sm:min-h-[220px] xl:min-h-[250px] 2xl:min-h-[290px]"
      >
        <PaneHeader title={title} badge={badge} actions={headerActions} withDivider />

        <div className="flex-1 flex flex-col justify-center py-2">{children}</div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-surface/75">
          {footerLeft}
          <div className="flex items-center gap-2 ml-auto">{footerActions}</div>
        </div>
      </GlassCard>
    </m.div>
  );
});
