// [app] Root mobile application shell routing Speak, lazy Pairing, and lazy History screens

import { Suspense, lazy, useCallback, useState } from 'react';
import { MobileShell } from './components/layout';
import type { MobileTab } from './data/navigation';
import { useMobileRelayState } from './hooks';
import { SpeakScreen } from './screens/SpeakScreen';

const PairingScreen = lazy(() => import('./screens/PairingScreen'));
const HistoryScreen = lazy(() => import('./screens/HistoryScreen'));

/**
 * Coordinates top-level tab navigation, persistent relay settings, and route-split screens.
 */
export function App() {
  const [activeTab, setActiveTab] = useState<MobileTab>('speak');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    pairing,
    setPairing,
    syncMode,
    autoSend,
    history,
    handleSyncModeChange,
    handleAutoSendChange,
    refreshHistory,
    handleDeleteHistoryItem,
  } = useMobileRelayState();

  const handleOpenPair = useCallback(() => setActiveTab('pair'), []);
  const handleDonePairing = useCallback(() => setActiveTab('speak'), []);
  const handleOpenSidebar = useCallback(() => setSidebarOpen(true), []);
  const handleCloseSidebar = useCallback(() => setSidebarOpen(false), []);

  return (
    <MobileShell
      activeTab={activeTab}
      sidebarOpen={sidebarOpen}
      pairing={pairing}
      syncMode={syncMode}
      autoSend={autoSend}
      onSelectTab={setActiveTab}
      onOpenPair={handleOpenPair}
      onOpenSidebar={handleOpenSidebar}
      onCloseSidebar={handleCloseSidebar}
      onSyncModeChange={handleSyncModeChange}
      onAutoSendChange={handleAutoSendChange}
    >
      {activeTab === 'speak' && (
        <SpeakScreen
          pairing={pairing}
          syncMode={syncMode}
          autoSend={autoSend}
          onOpenPair={handleOpenPair}
          onTranscriptSent={refreshHistory}
        />
      )}

      {activeTab !== 'speak' && (
        <Suspense fallback={null}>
          {activeTab === 'pair' && (
            <PairingScreen
              pairing={pairing}
              onPairingChange={setPairing}
              onDone={handleDonePairing}
            />
          )}

          {activeTab === 'history' && (
            <HistoryScreen
              history={history}
              syncMode={syncMode}
              pairing={pairing}
              onDeleteItem={handleDeleteHistoryItem}
              onOpenPair={handleOpenPair}
            />
          )}
        </Suspense>
      )}
    </MobileShell>
  );
}

export default App;
