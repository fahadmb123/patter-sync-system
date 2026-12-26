// [app] Desktop root with 3-state Auth Gate, deep-link code exchange, and lazy routes

import { domMax, LazyMotion, MotionConfig } from 'framer-motion';
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  AmbientBackdrop,
  AuthSplash,
  DesktopShell,
  WindowTitleBar,
} from './components/layout';
import { useDesktopAppState } from './hooks';
import {
  exchangeDesktopAuthCode,
  logoutDesktopSession,
  refreshDesktopSession,
  setInMemoryAccessToken,
  type DesktopAuthUser,
} from './lib/authApi';
import { bridge } from './lib/bridge';
import { LiveWorkspace } from './pages/LiveWorkspace';

type AuthStatus = 'checking' | 'unauthenticated' | 'authenticated';

type StartupAuthOutcome =
  | { status: 'authenticated'; accessToken: string; user?: DesktopAuthUser }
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
      return {
        status: 'authenticated',
        accessToken: refreshResult.accessToken,
        user: refreshResult.user,
      };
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
  const [sessionUser, setSessionUser] = useState<DesktopAuthUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isCompletingAuth, setIsCompletingAuth] = useState(false);

  const handledCodesRef = useRef<Set<string>>(new Set());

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
        setSessionUser(outcome.user ?? null);
        setAuthStatus('authenticated');
        return;
      }

      setAccessToken(null);
      setSessionUser(null);
      setAuthStatus('unauthenticated');
    });

    return () => {
      mounted = false;
    };
  }, []);

  const handleOpenBrowserLogin = useCallback(async () => {
    setAuthError(null);
    await bridge.openBrowserLogin();
  }, []);

  useEffect(() => {
    let mounted = true;

    const unsubscribe = bridge.subscribeAuthCallback((callbackUrl) => {
      void (async () => {
        let code: string | null = null;
        try {
          const parsed = new URL(callbackUrl);
          if (parsed.protocol !== 'pattersync:') return;
          code = parsed.searchParams.get('code')?.trim() ?? null;
        } catch {
          return;
        }

        if (!code || handledCodesRef.current.has(code)) return;
        handledCodesRef.current.add(code);

        if (mounted) {
          setIsCompletingAuth(true);
          setAuthError(null);
        }

        const exchange = await exchangeDesktopAuthCode(code);
        if (!mounted) return;

        setIsCompletingAuth(false);

        if (!exchange.ok) {
          setAuthError(exchange.message);
          return;
        }

        await bridge.saveRefreshToken(exchange.refreshToken);
        if (!mounted) return;

        setAccessToken(exchange.accessToken);
        setSessionUser(exchange.user);
        setAuthStatus('authenticated');
      })();
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const handleLogOut = useCallback(() => {
    void (async () => {
      const storedRefreshToken = await bridge.getRefreshToken();
      await logoutDesktopSession(storedRefreshToken);
      await bridge.clearRefreshToken();
      setAccessToken(null);
      setSessionUser(null);
      setAuthError(null);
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
              <AuthPage
                errorMessage={authError}
                isCompletingAuth={isCompletingAuth}
                onOpenBrowserLogin={handleOpenBrowserLogin}
              />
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
      userName={sessionUser?.fullName}
      userEmail={sessionUser?.email}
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
              userEmail={sessionUser?.email}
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
