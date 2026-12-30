import { Suspense, lazy, useCallback, useMemo } from 'react';
import {
  DesktopAuthHandoff,
  useAuthSessionSync,
  useAuthStore,
} from '../../features/auth';
import { LandingPage } from '../../features/landing';
import { RouteGuard, type RecoveryGuardState } from './RouteGuard';
import { useAppRoute } from './useAppRoute';

const AuthPage = lazy(() => import('../../features/auth/pages/AuthPage'));

export function AppRouter() {
  const { definition, isDesktopHandoff, desktopHandoff, resetToken, navigate } = useAppRoute();
  useAuthSessionSync();

  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isSessionVerified = useAuthStore((s) => s.isSessionVerified);
  const recoveryEmail = useAuthStore((s) => s.recoveryEmail);
  const isOtpVerified = useAuthStore((s) => s.isOtpVerified);
  const authNotice = useAuthStore((s) => s.authNotice);
  const setRecoveryEmail = useAuthStore((s) => s.setRecoveryEmail);
  const setOtpVerified = useAuthStore((s) => s.setOtpVerified);
  const setAuthNotice = useAuthStore((s) => s.setAuthNotice);

  const recoveryState = useMemo<RecoveryGuardState>(
    () => ({ hasEmail: recoveryEmail.trim().length > 0, isOtpVerified }),
    [recoveryEmail, isOtpVerified],
  );

  const handleOpenLogin = useCallback(() => {
    setAuthNotice(null);
    navigate('/login');
  }, [navigate, setAuthNotice]);

  const handleAuthenticated = useCallback(() => {
    setAuthNotice(null);
    setOtpVerified(false);
    if (!isDesktopHandoff) {
      navigate('/', { replace: true });
      return;
    }
    if (definition.path !== '/login') {
      navigate('/login', { replace: true });
    }
  }, [definition.path, isDesktopHandoff, navigate, setAuthNotice, setOtpVerified]);

  const handleRegistered = useCallback(
    (registeredEmail: string) => {
      setRecoveryEmail(registeredEmail);
      setAuthNotice('Account created successfully. Please sign in.');
      navigate('/login', { replace: true });
    },
    [navigate, setAuthNotice, setRecoveryEmail],
  );

  const handleOtpVerified = useCallback(() => {
    setOtpVerified(true);
    navigate('/reset-password');
  }, [navigate, setOtpVerified]);

  const handlePasswordUpdated = useCallback(() => {
    setOtpVerified(false);
    setAuthNotice('Password updated successfully. You can now sign in.');
    navigate('/login', { replace: true, preserveSearch: false });
  }, [navigate, setAuthNotice, setOtpVerified]);

  const handleClearNotice = useCallback(() => setAuthNotice(null), [setAuthNotice]);

  const showDesktopHandoff = isAuthenticated && isDesktopHandoff && definition.path === '/login';
  const isSessionLoading = isDesktopHandoff
    ? !isSessionVerified
    : !isAuthenticated && !isSessionVerified;

  return (
    <RouteGuard
      definition={definition}
      isAuthenticated={isAuthenticated}
      isSessionLoading={isSessionLoading}
      isDesktopHandoff={isDesktopHandoff}
      recoveryState={recoveryState}
      onRedirect={navigate}
    >
      {showDesktopHandoff && user ? (
        <DesktopAuthHandoff
          source={desktopHandoff.source}
          handoffState={desktopHandoff.state}
          codeChallenge={desktopHandoff.codeChallenge}
          redirectUri={desktopHandoff.redirectUri}
          onBackHome={() => navigate('/', { replace: true })}
        />
      ) : definition.authView ? (
        <Suspense fallback={null}>
          <AuthPage
            view={definition.authView}
            email={recoveryEmail}
            resetToken={resetToken}
            notice={authNotice}
            onEmailChange={setRecoveryEmail}
            onNavigate={navigate}
            onClearNotice={handleClearNotice}
            onOtpVerified={handleOtpVerified}
            onPasswordUpdated={handlePasswordUpdated}
            onRegistered={handleRegistered}
            onAuthenticated={handleAuthenticated}
          />
        </Suspense>
      ) : (
        <LandingPage onNavigateLogin={handleOpenLogin} />
      )}
    </RouteGuard>
  );
}
