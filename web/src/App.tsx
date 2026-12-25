// [app] Root web router wrapped with TanStack QueryClientProvider

import { QueryClientProvider } from '@tanstack/react-query';
import { Suspense, lazy, useCallback, useState } from 'react';
import { useAppRoute } from './hooks';
import { queryClient } from './lib/queryClient';
import { LandingPage } from './pages/LandingPage';

const AuthPage = lazy(() => import('./pages/AuthPage'));

export function App() {
  const { authView, navigate } = useAppRoute();
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const handleOpenLogin = useCallback(() => {
    setAuthNotice(null);
    navigate('/login');
  }, [navigate]);

  const handleAuthenticated = useCallback(
    (authedEmail: string) => {
      setSignedInEmail(authedEmail);
      setAuthNotice(null);
      navigate('/');
    },
    [navigate],
  );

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
  const handleSignOut = useCallback(() => setSignedInEmail(null), []);

  return (
    <QueryClientProvider client={queryClient}>
      {authView ? (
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
      )}
    </QueryClientProvider>
  );
}

export default App;
