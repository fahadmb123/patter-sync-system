// [app] Desktop companion root wired with centralized state hook and lazy routes

import { domMax, LazyMotion, MotionConfig } from 'framer-motion';
import { Suspense, lazy } from 'react';
import { AmbientBackdrop, DesktopShell, WindowTitleBar } from './components/layout';
import { useDesktopAppState } from './hooks';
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
  const {
    authenticated,
    activeRoute,
    pairingPin,
    activeEntry,
    history,
    setActiveRoute,
    setPairingPin,
    setActiveEntry,
    handleSaveToHistory,
    handleDeleteHistoryItem,
    handleClearHistory,
    handleLoadToLive,
    handleSignIn,
    handleLogOut,
  } = useDesktopAppState();

  if (!authenticated) {
    return (
      <LazyMotion features={domMax} strict>
        <MotionConfig reducedMotion="user">
          <div className="relative min-h-screen w-full overflow-x-hidden">
            <AmbientBackdrop />
            <WindowTitleBar pairingPin={pairingPin} />
            <Suspense fallback={null}>
              <AuthPage onContinue={handleSignIn} />
            </Suspense>
          </div>
        </MotionConfig>
      </LazyMotion>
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
