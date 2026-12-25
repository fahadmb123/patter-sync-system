// [app] Desktop companion root coordinating authentication, shared history, pairing PIN, and workspace views

import { Suspense, lazy, useCallback, useState } from 'react';
import { AmbientBackdrop, DesktopShell, WindowTitleBar, type AppRoute } from './components/layout';
import {
  appendHistoryItem,
  clearHistoryItems,
  deleteHistoryItem,
  getHistory,
  getPairingPin,
} from './lib/bridge';
import { LIVE_MOCK_TRANSCRIPT, type TranscriptEntry } from './lib/mockData';
import { LiveWorkspace } from './pages/LiveWorkspace';

const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })),
);
const HistoryPage = lazy(() =>
  import('./pages/HistoryPage').then((m) => ({ default: m.HistoryPage })),
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

export function App() {
  const [authenticated, setAuthenticated] = useState(true);
  const [activeRoute, setActiveRoute] = useState<AppRoute>('live');
  const [pairingPin, setPairingPin] = useState(() => getPairingPin());
  const [activeEntry, setActiveEntry] = useState<TranscriptEntry>(LIVE_MOCK_TRANSCRIPT);
  const [history, setHistory] = useState<TranscriptEntry[]>(() => getHistory());

  const handleSaveToHistory = useCallback((entry: TranscriptEntry) => {
    setHistory(appendHistoryItem(entry));
  }, []);

  const handleDeleteHistoryItem = useCallback((id: string) => {
    setHistory(deleteHistoryItem(id));
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory(clearHistoryItems());
  }, []);

  const handleLoadToLive = useCallback((entry: TranscriptEntry) => {
    setActiveEntry(entry);
    setActiveRoute('live');
  }, []);

  const handleLogOut = useCallback(() => {
    setAuthenticated(false);
    setActiveRoute('live');
  }, []);

  if (!authenticated) {
    return (
      <div className="relative min-h-screen w-full overflow-x-hidden">
        <AmbientBackdrop />
        <WindowTitleBar pairingPin={pairingPin} />
        <Suspense fallback={null}>
          <AuthPage onContinue={() => setAuthenticated(true)} />
        </Suspense>
      </div>
    );
  }

  return (
    <DesktopShell
      activeRoute={activeRoute}
      pairingPin={pairingPin}
      historyCount={history.length}
      onNavigate={setActiveRoute}
    >
      {activeRoute === 'live' && (
        <LiveWorkspace
          activeEntry={activeEntry}
          onSelectEntry={setActiveEntry}
          onSaveToHistory={handleSaveToHistory}
        />
      )}

      {activeRoute !== 'live' && (
        <Suspense fallback={null}>
          {activeRoute === 'history' && (
            <HistoryPage
              entries={history}
              onDeleteItem={handleDeleteHistoryItem}
              onClearAll={handleClearHistory}
              onLoadToLive={handleLoadToLive}
            />
          )}

          {activeRoute === 'settings' && (
            <SettingsPage
              pairingPin={pairingPin}
              onPinRegenerated={setPairingPin}
              onLogOut={handleLogOut}
            />
          )}
        </Suspense>
      )}
    </DesktopShell>
  );
}

export default App;
