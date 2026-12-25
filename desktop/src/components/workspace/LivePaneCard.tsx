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
      className={className}
    >
      <GlassCard
        as="section"
        variant="tier-2"
        aria-label={ariaLabel}
        className="h-full rounded-xl p-5 lg:p-6 xl:p-8 2xl:p-10 flex flex-col justify-between gap-4 xl:gap-gutter-lg min-h-[230px] lg:min-h-[300px] xl:min-h-[360px] 2xl:min-h-[440px] 3xl:min-h-[500px]"
      >
        <PaneHeader title={title} badge={badge} actions={headerActions} withDivider />

        <div className="flex-1 flex flex-col justify-center py-2 sm:py-gutter-md">{children}</div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-surface/75">
          {footerLeft}
          <div className="flex items-center gap-2 ml-auto">{footerActions}</div>
        </div>
      </GlassCard>
    </m.div>
  );
});
