import { domMax, LazyMotion, MotionConfig } from 'framer-motion';
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  AmbientBackdrop,
  AuthSplash,
  DesktopShell,
  WindowTitleBar,
} from './components/layout';
import { HistoryDrawer } from './components/history';
import { DevicePairingModal } from './components/settings';
import { useDesktopAppState, useLiveRelaySession } from './hooks';
import {
  exchangeDesktopAuthCode,
  logoutDesktopSession,
  pollDesktopAuthSession,
  refreshDesktopSession,
  setInMemoryAccessToken,
  type DesktopAuthUser,
} from './lib/authApi';
import { bridge, requestPersistentStorage } from './lib/bridge';
import { LiveWorkspace } from './pages/LiveWorkspace';
import type { SavedTranscript } from './storage/transcriptDb';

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
  const [pairingModalOpen, setPairingModalOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [pendingPkce, setPendingPkce] = useState<{ state: string; codeVerifier: string } | null>(
    null,
  );

  const handledCodesRef = useRef<Set<string>>(new Set());
  const pkceSessionRef = useRef<{ state: string; codeVerifier: string } | null>(null);
  const authCompletedRef = useRef(false);

  const {
    activeRoute,
    history,
    setActiveRoute,
    handleSaveToHistory,
    handleDeleteHistoryItem,
    handleClearHistory,
  } = useDesktopAppState();

  const liveRelay = useLiveRelaySession({
    enabled: authStatus === 'authenticated',
    onSaveToHistory: handleSaveToHistory,
  });

  const handleOpenPairing = useCallback(() => setPairingModalOpen(true), []);
  const handleClosePairing = useCallback(() => setPairingModalOpen(false), []);
  const handleOpenHistory = useCallback(() => setHistoryDrawerOpen(true), []);
  const handleCloseHistory = useCallback(() => setHistoryDrawerOpen(false), []);

  const handleLoadToLive = useCallback(
    (entry: SavedTranscript) => {
      liveRelay.handleLoadEntry(entry);
      setActiveRoute('live');
    },
    [liveRelay.handleLoadEntry, setActiveRoute],
  );

  useEffect(() => {
    setInMemoryAccessToken(accessToken);
  }, [accessToken]);

  useEffect(() => {
    void requestPersistentStorage();
  }, []);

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

  const finalizeAuthenticatedSession = useCallback(
    async (
      nextAccessToken: string,
      nextRefreshToken: string,
      nextUser: DesktopAuthUser,
    ): Promise<void> => {
      authCompletedRef.current = true;
      pkceSessionRef.current = null;
      setPendingPkce(null);
      await bridge.saveRefreshToken(nextRefreshToken);
      setAccessToken(nextAccessToken);
      setSessionUser(nextUser);
      setAuthError(null);
      setIsCompletingAuth(false);
      setAuthStatus('authenticated');
    },
    [],
  );

  const handleOpenBrowserLogin = useCallback(async () => {
    authCompletedRef.current = false;
    setAuthError(null);
    const launch = await bridge.openBrowserLogin();
    const nextPkce = { state: launch.state, codeVerifier: launch.codeVerifier };
    pkceSessionRef.current = nextPkce;
    setPendingPkce(nextPkce);
  }, []);

  const handleCancelBrowserLogin = useCallback(() => {
    pkceSessionRef.current = null;
    setPendingPkce(null);
  }, []);

  useEffect(() => {
    if (!pendingPkce || authStatus !== 'unauthenticated') return;

    let active = true;
    let requestInFlight = false;

    const timer = window.setInterval(() => {
      if (!active || requestInFlight || authCompletedRef.current) return;
      requestInFlight = true;

      void pollDesktopAuthSession(pendingPkce.state, pendingPkce.codeVerifier)
        .then(async (result) => {
          if (!active || authCompletedRef.current) return;

          if (result.status === 'authorized') {
            await finalizeAuthenticatedSession(
              result.accessToken,
              result.refreshToken,
              result.user,
            );
            return;
          }

          if (result.status === 'error') {
            pkceSessionRef.current = null;
            setPendingPkce(null);
            setAuthError(result.message);
          }
        })
        .finally(() => {
          requestInFlight = false;
        });
    }, 1500);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [authStatus, finalizeAuthenticatedSession, pendingPkce]);

  useEffect(() => {
    void requestPersistentStorage();
  }, []);

  useEffect(() => {
    let mounted = true;

    const unsubscribe = bridge.subscribeAuthCallback((callbackUrl) => {
      void (async () => {
        if (authCompletedRef.current) return;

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

        const exchange = await exchangeDesktopAuthCode(
          code,
          pkceSessionRef.current?.codeVerifier,
        );
        if (!mounted || authCompletedRef.current) return;

        if (!exchange.ok) {
          setIsCompletingAuth(false);
          setAuthError(exchange.message);
          return;
        }

        await finalizeAuthenticatedSession(
          exchange.accessToken,
          exchange.refreshToken,
          exchange.user,
        );
      })();
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [finalizeAuthenticatedSession]);

  const handleLogOut = useCallback(() => {
    void (async () => {
      authCompletedRef.current = false;
      pkceSessionRef.current = null;
      setPendingPkce(null);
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
          <div className="relative h-screen w-full overflow-hidden flex flex-col">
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
          <div className="relative h-screen w-full overflow-hidden flex flex-col">
            <AmbientBackdrop />
            <WindowTitleBar />
            <Suspense fallback={null}>
              <AuthPage
                errorMessage={authError}
                isCompletingAuth={isCompletingAuth}
                onOpenBrowserLogin={handleOpenBrowserLogin}
                onCancelBrowserLogin={handleCancelBrowserLogin}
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
      sessionId={liveRelay.sessionId}
      historyCount={history.length}
      isSocketConnected={liveRelay.isSocketConnected}
      isMobileConnected={liveRelay.isMobileConnected}
      isMobileActive={liveRelay.isMobileActive}
      userName={sessionUser?.fullName}
      userEmail={sessionUser?.email}
      onNavigate={setActiveRoute}
      onOpenPairing={handleOpenPairing}
    >
      {activeRoute === 'live' && (
        <LiveWorkspace
          sessionId={liveRelay.sessionId}
          historyCount={history.length}
          committedText={liveRelay.committedText}
          interimText={liveRelay.interimText}
          fullUnicodeText={liveRelay.fullUnicodeText}
          displayKarthika={liveRelay.displayKarthika}
          outputEncoding={liveRelay.outputEncoding}
          isSocketConnected={liveRelay.isSocketConnected}
          isMobileConnected={liveRelay.isMobileConnected}
          isMobileActive={liveRelay.isMobileActive}
          autoCopy={liveRelay.autoCopy}
          copiedKey={liveRelay.copiedKey}
          savedBadge={liveRelay.savedBadge}
          onToggleAutoCopy={liveRelay.handleToggleAutoCopy}
          onOutputEncodingChange={liveRelay.handleOutputEncodingChange}
          onOpenPairing={handleOpenPairing}
          onOpenHistory={handleOpenHistory}
          onCopyActive={liveRelay.handleCopyActive}
          onCopyUnicode={liveRelay.handleCopyUnicode}
          onCopyKarthika={liveRelay.handleCopyKarthika}
          onClear={liveRelay.handleClear}
          onSave={liveRelay.handleSave}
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
              sessionId={liveRelay.sessionId}
              isSocketConnected={liveRelay.isSocketConnected}
              isMobileConnected={liveRelay.isMobileConnected}
              isMobileActive={liveRelay.isMobileActive}
              copiedCode={liveRelay.copiedKey === 'code'}
              userEmail={sessionUser?.email}
              onCopyCode={liveRelay.handleCopySessionCode}
              onNewCode={liveRelay.regeneratePairingSession}
              onLogOut={handleLogOut}
            />
          )}
        </Suspense>
      )}

      <DevicePairingModal
        open={pairingModalOpen}
        sessionId={liveRelay.sessionId}
        isSocketConnected={liveRelay.isSocketConnected}
        isMobileConnected={liveRelay.isMobileConnected}
        isMobileActive={liveRelay.isMobileActive}
        copiedCode={liveRelay.copiedKey === 'code'}
        onCopyCode={liveRelay.handleCopySessionCode}
        onNewCode={liveRelay.regeneratePairingSession}
        onClose={handleClosePairing}
      />

      <HistoryDrawer
        open={historyDrawerOpen}
        entries={history}
        onLoadToLive={handleLoadToLive}
        onDeleteItem={handleDeleteHistoryItem}
        onClearAll={handleClearHistory}
        onClose={handleCloseHistory}
      />
    </DesktopShell>
  );
}

export default App;
