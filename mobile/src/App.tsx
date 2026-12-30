import { domMax, LazyMotion, MotionConfig } from 'framer-motion';
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HistoryDrawer } from './components/history';
import {
  AmbientBackdrop,
  AuthSplash,
  MobileShell,
} from './components/layout';
import { AppUpdateBanner } from './components/ui';
import type { MobileTab } from './data/navigation';
import { useMobileRelayState, useMobileVoiceStream } from './hooks';
import {
  exchangeMobileAuthCode,
  logoutMobileSession,
  pollMobileAuthSession,
  refreshMobileSession,
  setInMemoryAccessToken,
  type MobileAuthUser,
} from './lib/authApi';
import {
  authBridge,
  requestPersistentStorage,
  type PairingState,
} from './lib/bridge';
import { SpeakScreen } from './screens/SpeakScreen';
import type { SavedTranscript } from './storage/transcriptDb';
import {
  checkForUpdates,
  openApkUpdateDownload,
  type AvailableAppUpdate,
} from './utils/checkForUpdates';

type AuthStatus = 'checking' | 'unauthenticated' | 'authenticated';

type StartupAuthOutcome =
  | { status: 'authenticated'; accessToken: string; user?: MobileAuthUser }
  | { status: 'unauthenticated' };

let startupAuthPromise: Promise<StartupAuthOutcome> | null = null;

function restoreSessionOnStartup(): Promise<StartupAuthOutcome> {
  if (startupAuthPromise) return startupAuthPromise;

  startupAuthPromise = (async (): Promise<StartupAuthOutcome> => {
    const storedRefreshToken = await authBridge.getRefreshToken();
    if (!storedRefreshToken) {
      return { status: 'unauthenticated' };
    }

    const refreshResult = await refreshMobileSession(storedRefreshToken);
    if (refreshResult.ok) {
      await authBridge.saveRefreshToken(refreshResult.refreshToken);
      return {
        status: 'authenticated',
        accessToken: refreshResult.accessToken,
        user: refreshResult.user,
      };
    }

    await authBridge.clearRefreshToken();
    return { status: 'unauthenticated' };
  })().finally(() => {
    startupAuthPromise = null;
  });

  return startupAuthPromise;
}

const AuthScreen = lazy(() =>
  import('./screens/AuthScreen').then((m) => ({ default: m.AuthScreen })),
);
const PairingScreen = lazy(() => import('./screens/PairingScreen'));
const HistoryScreen = lazy(() => import('./screens/HistoryScreen'));
const SettingsScreen = lazy(() => import('./screens/SettingsScreen'));

export function App() {
  const [authStatus, setAuthStatus] = useState<AuthStatus>('checking');
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [sessionUser, setSessionUser] = useState<MobileAuthUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isCompletingAuth, setIsCompletingAuth] = useState(false);
  const [pendingPkce, setPendingPkce] = useState<{ state: string; codeVerifier: string } | null>(
    null,
  );
  const [browserLoginUrl, setBrowserLoginUrl] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<MobileTab>('speak');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [availableUpdate, setAvailableUpdate] = useState<AvailableAppUpdate | null>(null);
  const [updateBannerDismissed, setUpdateBannerDismissed] = useState(false);

  const handledCodesRef = useRef<Set<string>>(new Set());
  const pkceSessionRef = useRef<{ state: string; codeVerifier: string } | null>(null);
  const authCompletedRef = useRef(false);
  const exchangeInFlightRef = useRef(false);

  const {
    syncMode,
    autoSend,
    history,
    handleSyncModeChange,
    handleAutoSendChange,
    handleSaveToHistory,
    handleDeleteHistoryItem,
    handleClearHistory,
  } = useMobileRelayState();

  const voiceStream = useMobileVoiceStream({
    enabled: authStatus === 'authenticated',
    onTranscriptSaved: handleSaveToHistory,
  });

  const pairing = useMemo<PairingState>(
    () => ({
      connected: Boolean(voiceStream.pairedSessionId && voiceStream.isSessionJoined),
      desktopName: 'Windows Desktop',
      pairingCode: voiceStream.pairedSessionId,
    }),
    [voiceStream.isSessionJoined, voiceStream.pairedSessionId],
  );

  useEffect(() => {
    setInMemoryAccessToken(accessToken);
  }, [accessToken]);

  useEffect(() => {
    void requestPersistentStorage();
  }, []);

  useEffect(() => {
    let mounted = true;
    void checkForUpdates().then((result) => {
      if (!mounted) return;
      if (result.hasUpdate) {
        setAvailableUpdate(result);
        setUpdateBannerDismissed(false);
      }
    });
    return () => {
      mounted = false;
    };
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
      nextUser: MobileAuthUser,
    ): Promise<void> => {
      authCompletedRef.current = true;
      exchangeInFlightRef.current = false;
      pkceSessionRef.current = null;
      setPendingPkce(null);
      await authBridge.saveRefreshToken(nextRefreshToken);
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
    exchangeInFlightRef.current = false;
    setAuthError(null);

    try {
      const launch = await authBridge.openBrowserLogin();
      const nextPkce = { state: launch.state, codeVerifier: launch.codeVerifier };
      pkceSessionRef.current = nextPkce;
      setPendingPkce(nextPkce);
      setBrowserLoginUrl(launch.loginUrl);
    } catch (error) {
      pkceSessionRef.current = null;
      setPendingPkce(null);
      setBrowserLoginUrl(null);
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Unable to open browser for sign-in. Please try again.',
      );
    }
  }, []);

  const handleCancelBrowserLogin = useCallback(() => {
    pkceSessionRef.current = null;
    exchangeInFlightRef.current = false;
    setPendingPkce(null);
    setBrowserLoginUrl(null);
  }, []);

  useEffect(() => {
    if (!pendingPkce || authStatus !== 'unauthenticated') return;

    let active = true;
    let requestInFlight = false;

    const triggerPoll = () => {
      if (
        !active ||
        requestInFlight ||
        exchangeInFlightRef.current ||
        authCompletedRef.current
      ) {
        return;
      }

      requestInFlight = true;

      void pollMobileAuthSession(pendingPkce.state, pendingPkce.codeVerifier)
        .then(async (result) => {
          if (!active || exchangeInFlightRef.current || authCompletedRef.current) return;

          if (result.status === 'authorized') {
            exchangeInFlightRef.current = true;
            void authBridge.closeAuthBrowser();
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
    };

    const timer = window.setInterval(triggerPoll, 1500);
    const unsubscribeResume = authBridge.subscribeAuthResume(triggerPoll);

    return () => {
      active = false;
      window.clearInterval(timer);
      unsubscribeResume();
    };
  }, [authStatus, finalizeAuthenticatedSession, pendingPkce]);

  useEffect(() => {
    void requestPersistentStorage();
  }, []);

  useEffect(() => {
    let mounted = true;
    void checkForUpdates().then((result) => {
      if (!mounted) return;
      if (result.hasUpdate) {
        setAvailableUpdate(result);
        setUpdateBannerDismissed(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const unsubscribe = authBridge.subscribeAuthCallback((callbackUrl) => {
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
        exchangeInFlightRef.current = true;

        if (mounted) {
          setIsCompletingAuth(true);
          setAuthError(null);
        }

        const exchange = await exchangeMobileAuthCode(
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
      await voiceStream.stopMic();
      authCompletedRef.current = false;
      exchangeInFlightRef.current = false;
      pkceSessionRef.current = null;
      setPendingPkce(null);
      const storedRefreshToken = await authBridge.getRefreshToken();
      await logoutMobileSession(storedRefreshToken);
      await authBridge.clearRefreshToken();
      setAccessToken(null);
      setSessionUser(null);
      setAuthError(null);
      setSidebarOpen(false);
      setActiveTab('speak');
      setAuthStatus('unauthenticated');
    })();
  }, [voiceStream.stopMic]);

  const handleOpenPair = useCallback(() => setActiveTab('pair'), []);
  const handleDonePairing = useCallback(() => setActiveTab('speak'), []);
  const handleOpenHistoryTab = useCallback(() => setActiveTab('history'), []);
  const handleOpenSidebar = useCallback(() => setSidebarOpen(true), []);
  const handleCloseSidebar = useCallback(() => setSidebarOpen(false), []);
  const handleOpenHistoryDrawer = useCallback(() => setHistoryDrawerOpen(true), []);
  const handleCloseHistoryDrawer = useCallback(() => setHistoryDrawerOpen(false), []);

  const handleLoadToSpeak = useCallback(
    (entry: SavedTranscript) => {
      voiceStream.loadTranscriptText(entry.text);
      setActiveTab('speak');
    },
    [voiceStream.loadTranscriptText],
  );

  const handleCheckForUpdates = useCallback(async (): Promise<boolean> => {
    const result = await checkForUpdates();
    if (result.hasUpdate) {
      setAvailableUpdate(result);
      setUpdateBannerDismissed(false);
      return true;
    }
    return false;
  }, []);

  const handleDownloadUpdate = useCallback(() => {
    if (!availableUpdate) return;
    void openApkUpdateDownload(availableUpdate.apkUrl);
  }, [availableUpdate]);

  const handleDismissUpdate = useCallback(() => {
    setUpdateBannerDismissed(true);
  }, []);

  const updateOverlay = (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <AppUpdateBanner
          open={Boolean(availableUpdate && !updateBannerDismissed)}
          latestVersion={availableUpdate?.latestVersion ?? ''}
          releaseNotes={availableUpdate?.releaseNotes}
          onDownload={handleDownloadUpdate}
          onDismiss={handleDismissUpdate}
        />
      </MotionConfig>
    </LazyMotion>
  );

  if (authStatus === 'checking') {
    return (
      <>
        <LazyMotion features={domMax} strict>
          <MotionConfig reducedMotion="user">
            <div className="relative min-h-[100dvh] w-full overflow-x-hidden">
              <AmbientBackdrop />
              <AuthSplash />
            </div>
          </MotionConfig>
        </LazyMotion>
        {updateOverlay}
      </>
    );
  }

  if (authStatus === 'unauthenticated') {
    return (
      <>
        <LazyMotion features={domMax} strict>
          <MotionConfig reducedMotion="user">
            <div className="relative min-h-[100dvh] w-full overflow-x-hidden">
              <AmbientBackdrop />
              <Suspense fallback={null}>
                <AuthScreen
                  errorMessage={authError}
                  isCompletingAuth={isCompletingAuth}
                  loginUrl={browserLoginUrl}
                  onOpenBrowserLogin={handleOpenBrowserLogin}
                  onCancelBrowserLogin={handleCancelBrowserLogin}
                />
              </Suspense>
            </div>
          </MotionConfig>
        </LazyMotion>
        {updateOverlay}
      </>
    );
  }

  return (
    <>
      <MobileShell
      activeTab={activeTab}
      sidebarOpen={sidebarOpen}
      pairing={pairing}
      isSocketConnected={voiceStream.isSocketConnected}
      isLaptopConnected={voiceStream.isLaptopConnected}
      isListening={voiceStream.isRecording}
      syncMode={syncMode}
      autoSend={autoSend}
      userName={sessionUser?.fullName}
      userEmail={sessionUser?.email}
      onSelectTab={setActiveTab}
      onOpenPair={handleOpenPair}
      onOpenSidebar={handleOpenSidebar}
      onCloseSidebar={handleCloseSidebar}
      onSyncModeChange={handleSyncModeChange}
      onAutoSendChange={handleAutoSendChange}
      onLogOut={handleLogOut}
    >
      {activeTab === 'speak' && (
        <SpeakScreen
          pairing={pairing}
          syncMode={syncMode}
          historyCount={history.length}
          isRecording={voiceStream.isRecording}
          isSocketConnected={voiceStream.isSocketConnected}
          isLaptopConnected={voiceStream.isLaptopConnected}
          elapsed={voiceStream.elapsed}
          levels={voiceStream.levels}
          liveInterimText={voiceStream.liveInterimText}
          currentPhrase={voiceStream.currentPhrase}
          sentBadge={voiceStream.sentBadge}
          savedBadge={voiceStream.savedBadge}
          errorMessage={voiceStream.errorMessage}
          onToggleMic={voiceStream.toggleMic}
          onSyncModeChange={handleSyncModeChange}
          onSaveSession={voiceStream.saveSession}
          onClearDraft={voiceStream.clearDraft}
          onOpenHistory={handleOpenHistoryDrawer}
          onClearError={voiceStream.clearError}
          onOpenPair={handleOpenPair}
        />
      )}

      {activeTab !== 'speak' && (
        <Suspense fallback={null}>
          {activeTab === 'pair' && (
            <PairingScreen
              pairedSessionId={voiceStream.pairedSessionId}
              isSocketConnected={voiceStream.isSocketConnected}
              isSessionJoined={voiceStream.isSessionJoined}
              isLaptopConnected={voiceStream.isLaptopConnected}
              pairingError={voiceStream.pairingError}
              onPairWithCode={voiceStream.pairWithCode}
              onUnpair={voiceStream.unpairSession}
              onDone={handleDonePairing}
            />
          )}

          {activeTab === 'history' && (
            <HistoryScreen
              history={history}
              syncMode={syncMode}
              onSyncModeChange={handleSyncModeChange}
              onLoadEntry={handleLoadToSpeak}
              onDeleteItem={handleDeleteHistoryItem}
              onClearAll={handleClearHistory}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsScreen
              pairedSessionId={voiceStream.pairedSessionId}
              isSocketConnected={voiceStream.isSocketConnected}
              isSessionJoined={voiceStream.isSessionJoined}
              isLaptopConnected={voiceStream.isLaptopConnected}
              speechAvailable={voiceStream.speechAvailable}
              hasDraft={Boolean(voiceStream.fullDraftText.trim())}
              historyCount={history.length}
              syncMode={syncMode}
              autoSend={autoSend}
              userName={sessionUser?.fullName}
              userEmail={sessionUser?.email}
              availableUpdate={availableUpdate}
              onSyncModeChange={handleSyncModeChange}
              onAutoSendChange={handleAutoSendChange}
              onOpenPair={handleOpenPair}
              onOpenHistory={handleOpenHistoryTab}
              onClearDraft={voiceStream.clearDraft}
              onUnpair={voiceStream.unpairSession}
              onCheckForUpdates={handleCheckForUpdates}
              onDownloadUpdate={handleDownloadUpdate}
              onLogOut={handleLogOut}
            />
          )}
        </Suspense>
      )}

      <HistoryDrawer
        open={historyDrawerOpen}
        history={history}
        syncMode={syncMode}
        onSyncModeChange={handleSyncModeChange}
        onLoadEntry={handleLoadToSpeak}
        onDeleteItem={handleDeleteHistoryItem}
        onClearAll={handleClearHistory}
        onClose={handleCloseHistoryDrawer}
      />
    </MobileShell>
    {updateOverlay}
    </>
  );
}

export default App;
