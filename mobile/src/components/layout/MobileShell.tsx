import { domMax, LazyMotion, MotionConfig } from 'framer-motion';
import { memo, type ReactNode } from 'react';
import type { MobileTab } from '../../data/navigation';
import type { PairingState } from '../../lib/bridge';
import type { SyncMode } from '../../lib/mockData';
import { AmbientBackdrop } from './AmbientBackdrop';
import { BottomDock } from './BottomDock';
import { MobileHeader } from './MobileHeader';
import { MobileSidebar } from './MobileSidebar';

interface MobileShellProps {
  activeTab: MobileTab;
  sidebarOpen: boolean;
  pairing: PairingState;
  isSocketConnected?: boolean;
  isLaptopConnected?: boolean;
  isListening?: boolean;
  syncMode: SyncMode;
  autoSend: boolean;
  userName?: string;
  userEmail?: string;
  onSelectTab: (tab: MobileTab) => void;
  onOpenPair: () => void;
  onOpenSidebar: () => void;
  onCloseSidebar: () => void;
  onSyncModeChange: (mode: SyncMode) => void;
  onAutoSendChange: (enabled: boolean) => void;
  onLogOut?: () => void;
  children: ReactNode;
}

export const MobileShell = memo(function MobileShell({
  activeTab,
  sidebarOpen,
  pairing,
  isSocketConnected = false,
  isLaptopConnected = false,
  isListening = false,
  syncMode,
  autoSend,
  userName,
  userEmail,
  onSelectTab,
  onOpenPair,
  onOpenSidebar,
  onCloseSidebar,
  onSyncModeChange,
  onAutoSendChange,
  onLogOut,
  children,
}: MobileShellProps) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <div className="relative min-h-[100dvh] w-full overflow-x-hidden">
          <AmbientBackdrop />

          <div className="relative min-h-[100dvh] w-full max-w-[430px] mx-auto flex flex-col gap-3 px-3 sm:px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))]">
            <MobileHeader
              pairing={pairing}
              isSocketConnected={isSocketConnected}
              isLaptopConnected={isLaptopConnected}
              isListening={isListening}
              onOpenPair={onOpenPair}
              onOpenSidebar={onOpenSidebar}
            />
            {children}
          </div>

          <BottomDock activeTab={activeTab} onSelectTab={onSelectTab} />

          <MobileSidebar
            open={sidebarOpen}
            activeTab={activeTab}
            pairing={pairing}
            syncMode={syncMode}
            autoSend={autoSend}
            userName={userName}
            userEmail={userEmail}
            onClose={onCloseSidebar}
            onNavigate={onSelectTab}
            onSyncModeChange={onSyncModeChange}
            onAutoSendChange={onAutoSendChange}
            onLogOut={onLogOut}
          />
        </div>
      </MotionConfig>
    </LazyMotion>
  );
});
