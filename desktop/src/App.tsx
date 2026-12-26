// [app] Desktop root with 3-state startup Auth Gate, memory access token, and lazy routes

import { domMax, LazyMotion, MotionConfig } from 'framer-motion';
import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  AmbientBackdrop,
  AuthSplash,
  DesktopShell,
  WindowTitleBar,
} from './components/layout';
import { useDesktopAppState } from './hooks';
import {
  logoutDesktopSession,
  refreshDesktopSession,
  setInMemoryAccessToken,
} from './lib/authApi';
import { bridge } from './lib/bridge';
import { LiveWorkspace } from './pages/LiveWorkspace';

type AuthStatus = 'checking' | 'unauthenticated' | 'authenticated';

type StartupAuthOutcome =
  | { status: 'authenticated'; accessToken: string }
  | { status: 'unauthenticated' };

let startupAuthPromise: Promise<StartupAuthOutcome> | null = null;

function restoreSessionOnStartup(): Promise<StartupAuthOutcome> {
  if (startupAuthPromise) return startupAuthPromise;

  startupAuthPromise = (async (): Promise<StartupAuthOutcome> => {
    const storedRefreshToken = await bridge.getRefreshToken();
    if (!storedRefreshToken) {
      return { status: 'unauthenticated' };
    }

    const refreshResult = await refreshDesktopSession(storedRefreshToken);
    if (refreshResult.ok) {
      await bridge.saveRefreshToken(refreshResult.refreshToken);
      return { status: 'authenticated', accessToken: refreshResult.accessToken };
    }

    await bridge.clearRefreshToken();
    return { status: 'unauthenticated' };
  })().finally(() => {
    startupAuthPromise = null;
  });

  return startupAuthPromise;
}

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
  const [authStatus, setAuthStatus] = useState<AuthStatus>('checking');
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const {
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
  } = useDesktopAppState();

  useEffect(() => {
    setInMemoryAccessToken(accessToken);
  }, [accessToken]);

  useEffect(() => {
    let mounted = true;

    void restoreSessionOnStartup().then((outcome) => {
      if (!mounted) return;
      if (outcome.status === 'authenticated') {
        setAccessToken(outcome.accessToken);
        setAuthStatus('authenticated');
        return;
      }

      setAccessToken(null);
      setAuthStatus('unauthenticated');
    });

    return () => {
      mounted = false;
    };
  }, []);

  const handleOpenBrowserLogin = useCallback(async () => {
    await bridge.openBrowserLogin();
  }, []);

  useEffect(() => {
    return bridge.subscribeAuthCallback((callbackUrl) => {
      try {
        const parsed = new URL(callbackUrl);
        if (parsed.protocol === 'pattersync:') {
          console.info('[PatterSync] Received deep-link auth callback:', parsed.pathname);
        }
      } catch {
        // Ignore invalid deep-link payloads
      }
    });
  }, []);

  const handleLogOut = useCallback(() => {
    void (async () => {
      const storedRefreshToken = await bridge.getRefreshToken();
      await logoutDesktopSession(storedRefreshToken);
      await bridge.clearRefreshToken();
      setAccessToken(null);
      setAuthStatus('unauthenticated');
      setActiveRoute('live');
    })();
  }, [setActiveRoute]);

  if (authStatus === 'checking') {
    return (
      <LazyMotion features={domMax} strict>
        <MotionConfig reducedMotion="user">
          <div className="relative min-h-screen w-full overflow-x-hidden">
            <AmbientBackdrop />
            <WindowTitleBar />
            <AuthSplash />
          </div>
        </MotionConfig>
      </LazyMotion>
    );
  }

  if (authStatus === 'unauthenticated') {
    return (
      <LazyMotion features={domMax} strict>
        <MotionConfig reducedMotion="user">
          <div className="relative min-h-screen w-full overflow-x-hidden">
            <AmbientBackdrop />
            <WindowTitleBar />
            <Suspense fallback={null}>
              <AuthPage onOpenBrowserLogin={handleOpenBrowserLogin} />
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
