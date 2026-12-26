// [layout] Shared desktop shell wrapping LazyMotion, frameless title bar, sidebar, and transitions

import { AnimatePresence, domMax, LazyMotion, m, MotionConfig } from 'framer-motion';
import type { ReactNode } from 'react';
import type { AppRoute } from '../../data/desktopConfig';
import { AmbientBackdrop } from './AmbientBackdrop';
import { Sidebar } from './Sidebar';
import { WindowTitleBar } from './WindowTitleBar';

interface DesktopShellProps {
  activeRoute: AppRoute;
  pairingPin: string;
  historyCount: number;
  userName?: string;
  userEmail?: string;
  onNavigate: (route: AppRoute) => void;
  onSyncPhone?: () => void;
  children: ReactNode;
}

/**
 * Top-level desktop application frame with GPU-composited route transitions and LazyMotion.
 */
export function DesktopShell({
  activeRoute,
  pairingPin,
  historyCount,
  userName,
  userEmail,
  onNavigate,
  onSyncPhone,
  children,
}: DesktopShellProps) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <div className="relative min-h-screen w-full overflow-x-hidden">
          <AmbientBackdrop />
          <WindowTitleBar onNavigateHome={() => onNavigate('live')} />

          <div className="relative min-h-screen w-full pt-20 2xl:pt-[88px] px-3 sm:px-gutter-md 2xl:px-5 pb-3.5 sm:pb-gutter-md 2xl:pb-5 flex gap-3 sm:gap-gutter-md 2xl:gap-5">
            <Sidebar
              activeRoute={activeRoute}
              pairingPin={pairingPin}
              historyCount={historyCount}
              userName={userName}
              userEmail={userEmail}
              onNavigate={onNavigate}
              onSyncPhone={onSyncPhone}
            />

            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={activeRoute}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="flex-1 min-w-0 flex"
              >
                {children}
              </m.div>
            </AnimatePresence>
          </div>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
