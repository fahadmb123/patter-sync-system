import { Suspense, lazy, useCallback, useMemo, useState } from 'react';
import { DesktopAuthHandoff } from '../components/auth';
import { useAuthSessionQuery, useSignOutMutation } from '../hooks';
import { LandingPage } from '../pages/LandingPage';
import { RouteGuard, type RecoveryGuardState } from './RouteGuard';
import { useAppRoute } from './useAppRoute';

const AuthPage = lazy(() => import('../pages/AuthPage'));

export function AppRouter() {
  const { definition, isDesktopHandoff, desktopHandoff, navigate } = useAppRoute();
  const sessionQuery = useAuthSessionQuery();
  const signOutMutation = useSignOutMutation();

  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const signedInEmail = sessionQuery.data?.email ?? null;
  const isAuthenticated = signedInEmail !== null;

  const recoveryState = useMemo<RecoveryGuardState>(
    () => ({ hasEmail: recoveryEmail.trim().length > 0, isOtpVerified }),
    [recoveryEmail, isOtpVerified],
  );

  const handleRecoveryEmailChange = useCallback((nextEmail: string) => {
    setRecoveryEmail(nextEmail);
    setIsOtpVerified(false);
  }, []);

  const handleOpenLogin = useCallback(() => {
    setAuthNotice(null);
    navigate('/login');
  }, [navigate]);

  const handleAuthenticated = useCallback(() => {
    setAuthNotice(null);
    setIsOtpVerified(false);
    if (!isDesktopHandoff) {
      navigate('/', { replace: true });
    }
  }, [isDesktopHandoff, navigate]);

  const handleRegistered = useCallback(
    (registeredEmail: string) => {
      setRecoveryEmail(registeredEmail);
      setIsOtpVerified(false);
      setAuthNotice('Account created successfully. Please sign in.');
      navigate('/login', { replace: true });
    },
    [navigate],
  );

  const handleCodeSent = useCallback(() => {
    setIsOtpVerified(false);
    navigate('/verify-email');
  }, [navigate]);

  const handleOtpVerified = useCallback(() => {
    setIsOtpVerified(true);
    navigate('/reset-password');
  }, [navigate]);

  const handlePasswordUpdated = useCallback(() => {
    setIsOtpVerified(false);
    setAuthNotice('Email verified and password updated. You can now sign in.');
    navigate('/login', { replace: true });
  }, [navigate]);

  const handleClearNotice = useCallback(() => setAuthNotice(null), []);
  const handleSignOut = useCallback(() => signOutMutation.mutate(), [signOutMutation]);

  const showDesktopHandoff = isAuthenticated && isDesktopHandoff && definition.path === '/login';

  return (
    <RouteGuard
      definition={definition}
      isAuthenticated={isAuthenticated}
      isSessionLoading={sessionQuery.isPending}
      isDesktopHandoff={isDesktopHandoff}
      recoveryState={recoveryState}
      onRedirect={navigate}
    >
      {showDesktopHandoff && signedInEmail ? (
        <DesktopAuthHandoff
          email={signedInEmail}
          handoffState={desktopHandoff.state}
          codeChallenge={desktopHandoff.codeChallenge}
          onBackHome={() => navigate('/', { replace: true })}
          onSignOut={handleSignOut}
        />
      ) : definition.authView ? (
        <Suspense fallback={null}>
          <AuthPage
            view={definition.authView}
            email={recoveryEmail}
            notice={authNotice}
            onEmailChange={handleRecoveryEmailChange}
            onNavigate={navigate}
            onClearNotice={handleClearNotice}
            onCodeSent={handleCodeSent}
            onOtpVerified={handleOtpVerified}
            onPasswordUpdated={handlePasswordUpdated}
            onRegistered={handleRegistered}
            onAuthenticated={handleAuthenticated}
          />
        </Suspense>
      ) : (
        <LandingPage
          signedInEmail={signedInEmail}
          onNavigateLogin={handleOpenLogin}
          onSignOut={handleSignOut}
        />
      )}
    </RouteGuard>
  );
}
