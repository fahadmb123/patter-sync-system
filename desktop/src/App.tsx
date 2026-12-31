import { AnimatePresence, domMax, LazyMotion, MotionConfig } from 'framer-motion';
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  AmbientBackdrop,
  AuthSplash,
  DesktopShell,
  WindowTitleBar,
} from './components/layout';
import { HistoryDrawer } from './components/history';
import { DevicePairingModal } from './components/settings';
import { DesktopUpdateBanner } from './components/ui';
import {
  useDesktopAppState,
  useDesktopUpdater,
  useLiveRelaySession,
  useServiceReadiness,
} from './hooks';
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
  | { status: 'unauthenticated'; transientFailure: boolean };

const STARTUP_RETRY_DELAYS_MS = [700, 1200, 1800, 2500] as const;
const SESSION_KEEPALIVE_INTERVAL_MS = 12 * 60 * 1000;

let startupAuthPromise: Promise<StartupAuthOutcome> | null = null;

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function restoreSessionOnStartup(): Promise<StartupAuthOutcome> {
  if (startupAuthPromise) return startupAuthPromise;

  startupAuthPromise = (async (): Promise<StartupAuthOutcome> => {
    const storedRefreshToken = await bridge.getRefreshToken();
    if (!storedRefreshToken) {
      return { status: 'unauthenticated', transientFailure: false };
    }

    for (let attempt = 0; attempt <= STARTUP_RETRY_DELAYS_MS.length; attempt += 1) {
      const refreshResult = await refreshDesktopSession(storedRefreshToken);
      if (refreshResult.ok) {
        await bridge.saveRefreshToken(refreshResult.refreshToken);
        return {
          status: 'authenticated',
          accessToken: refreshResult.accessToken,
          user: refreshResult.user,
        };
      }

      if (refreshResult.unauthorized) {
        await bridge.clearRefreshToken();
        return { status: 'unauthenticated', transientFailure: false };
      }

      const retryDelay = STARTUP_RETRY_DELAYS_MS[attempt];
      if (retryDelay === undefined) {
        return { status: 'unauthenticated', transientFailure: true };
      }

      await waitMs(retryDelay);
    }

    return { status: 'unauthenticated', transientFailure: true };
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
  const [canRetrySavedSession, setCanRetrySavedSession] = useState(false);
  const [isCompletingAuth, setIsCompletingAuth] = useState(false);
  const [pairingModalOpen, setPairingModalOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [pendingPkce, setPendingPkce] = useState<{ state: string; codeVerifier: string } | null>(
    null,
  );

  const handledCodesRef = useRef<Set<string>>(new Set());
  const pkceSessionRef = useRef<{ state: string; codeVerifier: string } | null>(null);
  const authCompletedRef = useRef(false);
  const exchangeInFlightRef = useRef(false);

  const {
    isWaking,
    isVerified: isServiceVerified,
    statusMessage: wakeStatusMessage,
    errorMessage: healthErrorMessage,
    ensureReady,
    retryCheck,
    clearError: clearHealthError,
  } = useServiceReadiness();

  const {
    activeRoute,
    history,
    setActiveRoute,
    handleSaveToHistory,
    handleRenameHistoryItem,
    handleDeleteHistoryItem,
    handleClearHistory,
  } = useDesktopAppState();

  const liveRelay = useLiveRelaySession({
    enabled: authStatus === 'authenticated',
    onSaveToHistory: handleSaveToHistory,
  });

  const updater = useDesktopUpdater();

  const updateOverlay = (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <DesktopUpdateBanner
          open={updater.bannerOpen}
          updateState={updater.updateState}
          onUpdate={() => void updater.startUpdateDownload()}
          onRestartNow={() => void updater.installUpdateNow()}
          onDismiss={updater.dismissBanner}
        />
      </MotionConfig>
    </LazyMotion>
  );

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

  const handleRenameEntry = useCallback(
    (id: string, nextTitle: string) => {
      void handleRenameHistoryItem(id, nextTitle).then((updated) => {
        if (updated) {
          liveRelay.syncSavedEntry(updated);
        }
      });
    },
    [handleRenameHistoryItem, liveRelay.syncSavedEntry],
  );

  useEffect(() => {
    setInMemoryAccessToken(accessToken);
  }, [accessToken]);

  useEffect(() => {
    void requestPersistentStorage();
  }, []);

  const runStartupAuthFlow = useCallback(
    async (forceHealthRetry = false): Promise<boolean> => {
      const ready = await (forceHealthRetry ? retryCheck() : ensureReady());
      if (!ready) {
        setAccessToken(null);
        setSessionUser(null);
        setCanRetrySavedSession(false);
        setAuthStatus('unauthenticated');
        return false;
      }

      const outcome = await restoreSessionOnStartup();
      if (outcome.status === 'authenticated') {
        setAccessToken(outcome.accessToken);
        setSessionUser(outcome.user ?? null);
        setCanRetrySavedSession(false);
        setAuthError(null);
        setAuthStatus('authenticated');
        return true;
      }

      setAccessToken(null);
      setSessionUser(null);
      setCanRetrySavedSession(outcome.transientFailure);
      setAuthError(
        outcome.transientFailure
          ? "Can't connect right now. Check your internet connection and try again."
          : null,
      );
      setAuthStatus('unauthenticated');
      return false;
    },
    [ensureReady, retryCheck],
  );

  useEffect(() => {
    let mounted = true;

    void (async () => {
      const ready = await ensureReady();
      if (!mounted) return;
      if (!ready) {
        setAccessToken(null);
        setSessionUser(null);
        setCanRetrySavedSession(false);
        setAuthStatus('unauthenticated');
        return;
      }

      const outcome = await restoreSessionOnStartup();
      if (!mounted) return;
      if (outcome.status === 'authenticated') {
        setAccessToken(outcome.accessToken);
        setSessionUser(outcome.user ?? null);
        setCanRetrySavedSession(false);
        setAuthError(null);
        setAuthStatus('authenticated');
        return;
      }

      setAccessToken(null);
      setSessionUser(null);
      setCanRetrySavedSession(outcome.transientFailure);
      setAuthError(
        outcome.transientFailure
          ? "Can't connect right now. Check your internet connection and try again."
          : null,
      );
      setAuthStatus('unauthenticated');
    })();

    return () => {
      mounted = false;
    };
  }, [ensureReady]);

  useEffect(() => {
    if (authStatus !== 'authenticated') return;

    let active = true;
    const renewSession = async () => {
      const storedRefreshToken = await bridge.getRefreshToken();
      if (!storedRefreshToken || !active) return;

      const refreshResult = await refreshDesktopSession(storedRefreshToken);
      if (!active) return;

      if (refreshResult.ok) {
        await bridge.saveRefreshToken(refreshResult.refreshToken);
        if (!active) return;
        setAccessToken(refreshResult.accessToken);
        if (refreshResult.user) {
          setSessionUser(refreshResult.user);
        }
        return;
      }

      if (refreshResult.unauthorized) {
        await bridge.clearRefreshToken();
        if (!active) return;
        setAccessToken(null);
        setSessionUser(null);
        setCanRetrySavedSession(false);
        setAuthStatus('unauthenticated');
      }
    };

    const intervalId = window.setInterval(() => {
      void renewSession();
    }, SESSION_KEEPALIVE_INTERVAL_MS);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [authStatus]);

  const handleRetrySavedSession = useCallback(async () => {
    setAuthError(null);
    clearHealthError();
    setAuthStatus('checking');
    await runStartupAuthFlow(true);
  }, [clearHealthError, runStartupAuthFlow]);

  const finalizeAuthenticatedSession = useCallback(
    async (
      nextAccessToken: string,
      nextRefreshToken: string,
      nextUser: DesktopAuthUser,
    ): Promise<void> => {
      authCompletedRef.current = true;
      exchangeInFlightRef.current = false;
      pkceSessionRef.current = null;
      setPendingPkce(null);
      await bridge.saveRefreshToken(nextRefreshToken);
      setAccessToken(nextAccessToken);
      setSessionUser(nextUser);
      setCanRetrySavedSession(false);
      clearHealthError();
      setAuthError(null);
      setIsCompletingAuth(false);
      setAuthStatus('authenticated');
    },
    [clearHealthError],
  );

  const handleOpenBrowserLogin = useCallback(async (): Promise<boolean> => {
    authCompletedRef.current = false;
    exchangeInFlightRef.current = false;
    setAuthError(null);
    clearHealthError();

    if (!isServiceVerified) {
      const ready = await ensureReady();
      if (!ready) {
        return false;
      }
    }

    const launch = await bridge.openBrowserLogin();
    const nextPkce = { state: launch.state, codeVerifier: launch.codeVerifier };
    pkceSessionRef.current = nextPkce;
    setPendingPkce(nextPkce);
    return true;
  }, [clearHealthError, ensureReady, isServiceVerified]);

  const handleCancelBrowserLogin = useCallback(() => {
    pkceSessionRef.current = null;
    exchangeInFlightRef.current = false;
    setPendingPkce(null);
  }, []);

  useEffect(() => {
    if (!pendingPkce || authStatus !== 'unauthenticated') return;

    let active = true;
    let requestInFlight = false;

    const timer = window.setInterval(() => {
      if (
        !active ||
        requestInFlight ||
        exchangeInFlightRef.current ||
        authCompletedRef.current
      ) {
        return;
      }
      requestInFlight = true;

      void pollDesktopAuthSession(pendingPkce.state, pendingPkce.codeVerifier)
        .then(async (result) => {
          if (!active || exchangeInFlightRef.current || authCompletedRef.current) return;

          if (result.status === 'authorized') {
            exchangeInFlightRef.current = true;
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
        if (authCompletedRef.current || exchangeInFlightRef.current) return;

        let code: string | null = null;
        try {
          const parsed = new URL(callbackUrl);
          const normalizedPath = parsed.pathname.replace(/\/+$/, '');
          if (
            parsed.protocol !== 'pattersync:' ||
            parsed.hostname.toLowerCase() !== 'auth' ||
            (normalizedPath !== '' && normalizedPath !== '/callback')
          ) {
            return;
          }
          const callbackState = parsed.searchParams.get('state')?.trim();
          if (
            callbackState &&
            pkceSessionRef.current?.state &&
            callbackState !== pkceSessionRef.current.state
          ) {
            return;
          }
          code = parsed.searchParams.get('code')?.trim() ?? null;
        } catch {
          return;
        }

        if (!code || handledCodesRef.current.has(code)) return;
        handledCodesRef.current.add(code);
        exchangeInFlightRef.current = true;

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
          exchangeInFlightRef.current = false;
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
      exchangeInFlightRef.current = false;
      pkceSessionRef.current = null;
      setPendingPkce(null);
      setCanRetrySavedSession(false);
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
      <>
        <LazyMotion features={domMax} strict>
          <MotionConfig reducedMotion="user">
            <div className="relative h-screen w-full overflow-hidden flex flex-col">
              <AmbientBackdrop />
              <WindowTitleBar />
              <AuthSplash statusMessage={wakeStatusMessage} />
            </div>
          </MotionConfig>
        </LazyMotion>
        {updateOverlay}
      </>
    );
  }

  if (authStatus === 'unauthenticated') {
    const displayedAuthError = authError ?? healthErrorMessage;
    const canTryAgain = Boolean(healthErrorMessage || canRetrySavedSession);

    return (
      <>
        <LazyMotion features={domMax} strict>
          <MotionConfig reducedMotion="user">
            <div className="relative h-screen w-full overflow-hidden flex flex-col">
              <AmbientBackdrop />
              <WindowTitleBar />
              <Suspense fallback={null}>
                <AuthPage
                  errorMessage={displayedAuthError}
                  isCompletingAuth={isCompletingAuth}
                  canTryAgain={canTryAgain}
                  onTryAgain={handleRetrySavedSession}
                  onOpenBrowserLogin={handleOpenBrowserLogin}
                  onCancelBrowserLogin={handleCancelBrowserLogin}
                />
              </Suspense>
              <AnimatePresence>
                {isWaking && <AuthSplash overlay statusMessage={wakeStatusMessage} />}
              </AnimatePresence>
            </div>
          </MotionConfig>
        </LazyMotion>
        {updateOverlay}
      </>
    );
  }

  return (
    <>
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
          sessionTitle={liveRelay.sessionTitle}
          fullUnicodeText={liveRelay.fullUnicodeText}
          displayKarthika={liveRelay.displayKarthika}
          outputEncoding={liveRelay.outputEncoding}
          isSocketConnected={liveRelay.isSocketConnected}
          isMobileConnected={liveRelay.isMobileConnected}
          isMobileActive={liveRelay.isMobileActive}
          autoCopy={liveRelay.autoCopy}
          copiedKey={liveRelay.copiedKey}
          savedBadge={liveRelay.savedBadge}
          onTitleChange={liveRelay.handleTitleChange}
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
              onRenameItem={handleRenameEntry}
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
              updateState={updater.updateState}
              checkingUpdates={updater.checkingUpdates}
              onCopyCode={liveRelay.handleCopySessionCode}
              onNewCode={liveRelay.regeneratePairingSession}
              onCheckForUpdates={updater.checkForUpdates}
              onStartUpdate={updater.startUpdateDownload}
              onInstallUpdate={updater.installUpdateNow}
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
        onRenameItem={handleRenameEntry}
        onDeleteItem={handleDeleteHistoryItem}
        onClearAll={handleClearHistory}
        onClose={handleCloseHistory}
      />
      </DesktopShell>
      {updateOverlay}
    </>
  );
}

export default App;
