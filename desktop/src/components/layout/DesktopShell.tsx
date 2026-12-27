import { AnimatePresence, domMax, LazyMotion, m, MotionConfig } from 'framer-motion';
import type { ReactNode } from 'react';
import type { AppRoute } from '../../data/desktopConfig';
import { AmbientBackdrop } from './AmbientBackdrop';
import { Sidebar } from './Sidebar';
import { WindowTitleBar } from './WindowTitleBar';

interface DesktopShellProps {
  activeRoute: AppRoute;
  sessionId: string;
  historyCount: number;
  isSocketConnected?: boolean;
  isMobileConnected?: boolean;
  isMobileActive?: boolean;
  userName?: string;
  userEmail?: string;
  onNavigate: (route: AppRoute) => void;
  onOpenPairing?: () => void;
  children: ReactNode;
}

export function DesktopShell({
  activeRoute,
  sessionId,
  historyCount,
  isSocketConnected = false,
  isMobileConnected = false,
  isMobileActive = false,
  userName,
  userEmail,
  onNavigate,
  onOpenPairing,
  children,
}: DesktopShellProps) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <div className="relative h-screen w-full overflow-hidden flex flex-col">
          <AmbientBackdrop />
          <WindowTitleBar onNavigateHome={() => onNavigate('live')} />

          <div className="relative flex-1 min-h-0 w-full pt-16 sm:pt-20 2xl:pt-[88px] px-2.5 sm:px-gutter-md 2xl:px-5 pb-2.5 sm:pb-gutter-md 2xl:pb-5 flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-gutter-md 2xl:gap-5 overflow-hidden">
            <Sidebar
              activeRoute={activeRoute}
              sessionId={sessionId}
              historyCount={historyCount}
              isSocketConnected={isSocketConnected}
              isMobileConnected={isMobileConnected}
              isMobileActive={isMobileActive}
              userName={userName}
              userEmail={userEmail}
              onNavigate={onNavigate}
              onOpenPairing={onOpenPairing}
            />

            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={activeRoute}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden"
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
