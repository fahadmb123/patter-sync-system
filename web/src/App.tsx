// [app] Root web router synced with server HTTP-only cookie session via TanStack Query

import { QueryClientProvider } from '@tanstack/react-query';
import { Suspense, lazy, useCallback, useState } from 'react';
import { useAppRoute, useAuthSessionQuery, useSignOutMutation } from './hooks';
import { queryClient } from './lib/queryClient';
import { LandingPage } from './pages/LandingPage';

const AuthPage = lazy(() => import('./pages/AuthPage'));

function AppRouter() {
  const { authView, navigate } = useAppRoute();
  const sessionQuery = useAuthSessionQuery();
  const signOutMutation = useSignOutMutation();

  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const signedInEmail = sessionQuery.data?.email ?? null;

  const handleOpenLogin = useCallback(() => {
    setAuthNotice(null);
    navigate('/login');
  }, [navigate]);

  const handleAuthenticated = useCallback(() => {
    setAuthNotice(null);
    navigate('/');
  }, [navigate]);

  const handleRegistered = useCallback(
    (registeredEmail: string) => {
      setRecoveryEmail(registeredEmail);
      setAuthNotice('Account created successfully. Please sign in.');
      navigate('/login');
    },
    [navigate],
  );

  const handlePasswordUpdated = useCallback(() => {
    setAuthNotice('Email verified and password updated. You can now sign in.');
    navigate('/login');
  }, [navigate]);

  const handleClearNotice = useCallback(() => setAuthNotice(null), []);
  const handleSignOut = useCallback(() => signOutMutation.mutate(), [signOutMutation]);

  return authView ? (
    <Suspense fallback={null}>
      <AuthPage
        view={authView}
        email={recoveryEmail}
        notice={authNotice}
        signedInEmail={signedInEmail}
        onEmailChange={setRecoveryEmail}
        onNavigate={navigate}
        onClearNotice={handleClearNotice}
        onPasswordUpdated={handlePasswordUpdated}
        onRegistered={handleRegistered}
        onAuthenticated={handleAuthenticated}
        onSignOut={handleSignOut}
      />
    </Suspense>
  ) : (
    <LandingPage
      signedInEmail={signedInEmail}
      onNavigateLogin={handleOpenLogin}
      onSignOut={handleSignOut}
    />
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppRouter />
    </QueryClientProvider>
  );
}

export default App;
