import { MotionConfig } from 'framer-motion';
import { useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { BottomDock, type MobileTab } from './components/BottomDock';
import { HistorySettingsDrawer } from './components/HistorySettingsDrawer';
import {
  getAutoSend,
  getMobileHistory,
  getPairingState,
  getSyncMode,
  setAutoSend as persistAutoSend,
  setSyncMode as persistSyncMode,
  type PairingState,
} from './lib/bridge';
import type { MobileTranscript, SyncMode } from './lib/mockData';
import { PairingScreen } from './screens/PairingScreen';
import { SpeakScreen } from './screens/SpeakScreen';

export function App() {
  const [activeTab, setActiveTab] = useState<MobileTab>('speak');
  const [drawerOpen, setDrawerOpen] = useState(false);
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

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100dvh] w-full overflow-x-hidden">
        <AmbientBackdrop />

        <div className="relative min-h-[100dvh] w-full max-w-[430px] mx-auto flex flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(6.25rem+env(safe-area-inset-bottom))]">
          {activeTab === 'speak' && (
            <SpeakScreen
              pairing={pairing}
              syncMode={syncMode}
              autoSend={autoSend}
              onOpenPair={() => setActiveTab('pair')}
              onOpenDrawer={() => setDrawerOpen(true)}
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
        </div>

        <BottomDock
          activeTab={activeTab}
          drawerOpen={drawerOpen}
          onSelectTab={(tab) => {
            setDrawerOpen(false);
            setActiveTab(tab);
          }}
          onOpenDrawer={() => setDrawerOpen(true)}
        />

        <HistorySettingsDrawer
          open={drawerOpen}
          syncMode={syncMode}
          autoSend={autoSend}
          history={history}
          onClose={() => setDrawerOpen(false)}
          onSyncModeChange={handleSyncModeChange}
          onAutoSendChange={handleAutoSendChange}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
