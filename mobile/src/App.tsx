import { MotionConfig } from 'framer-motion';
import { useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { BottomDock, type MobileTab } from './components/BottomDock';
import { MobileHeader } from './components/MobileHeader';
import { MobileSidebar } from './components/MobileSidebar';
import {
  deleteMobileHistoryItem,
  getAutoSend,
  getMobileHistory,
  getPairingState,
  getSyncMode,
  setAutoSend as persistAutoSend,
  setSyncMode as persistSyncMode,
  type PairingState,
} from './lib/bridge';
import type { MobileTranscript, SyncMode } from './lib/mockData';
import { HistoryScreen } from './screens/HistoryScreen';
import { PairingScreen } from './screens/PairingScreen';
import { SpeakScreen } from './screens/SpeakScreen';

export function App() {
  const [activeTab, setActiveTab] = useState<MobileTab>('speak');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pairing, setPairing] = useState<PairingState>(() => getPairingState());
  const [syncMode, setSyncMode] = useState<SyncMode>(() => getSyncMode());
  const [autoSend, setAutoSend] = useState<boolean>(() => getAutoSend());
  const [history, setHistory] = useState<MobileTranscript[]>(() =>
    getMobileHistory(),
  );

  function handleSyncModeChange(mode: SyncMode) {
    setSyncMode(mode);
    persistSyncMode(mode);
  }

  function handleAutoSendChange(enabled: boolean) {
    setAutoSend(enabled);
    persistAutoSend(enabled);
  }

  function refreshHistory() {
    setHistory(getMobileHistory());
  }

  function handleDeleteHistoryItem(id: string) {
    setHistory(deleteMobileHistoryItem(id));
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100dvh] w-full overflow-x-hidden">
        <AmbientBackdrop />

        <div className="relative min-h-[100dvh] w-full max-w-[430px] mx-auto flex flex-col gap-3 px-3 sm:px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))]">
          <MobileHeader
            pairing={pairing}
            onOpenPair={() => setActiveTab('pair')}
            onOpenSidebar={() => setSidebarOpen(true)}
          />

          {activeTab === 'speak' && (
            <SpeakScreen
              pairing={pairing}
              syncMode={syncMode}
              autoSend={autoSend}
              onOpenPair={() => setActiveTab('pair')}
              onTranscriptSent={refreshHistory}
            />
          )}

          {activeTab === 'pair' && (
            <PairingScreen
              pairing={pairing}
              onPairingChange={setPairing}
              onDone={() => setActiveTab('speak')}
            />
          )}

          {activeTab === 'history' && (
            <HistoryScreen
              history={history}
              syncMode={syncMode}
              pairing={pairing}
              onDeleteItem={handleDeleteHistoryItem}
              onOpenPair={() => setActiveTab('pair')}
            />
          )}
        </div>

        <BottomDock activeTab={activeTab} onSelectTab={setActiveTab} />

        <MobileSidebar
          open={sidebarOpen}
          activeTab={activeTab}
          pairing={pairing}
          syncMode={syncMode}
          autoSend={autoSend}
          onClose={() => setSidebarOpen(false)}
          onNavigate={setActiveTab}
          onSyncModeChange={handleSyncModeChange}
          onAutoSendChange={handleAutoSendChange}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
