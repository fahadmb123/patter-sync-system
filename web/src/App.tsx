// [app] Root web router connecting public landing page and dedicated authentication pages

import { Suspense, lazy, useCallback, useState } from 'react';
import { useAppRoute } from './hooks';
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

  const handlePasswordUpdated = useCallback(() => {
    setAuthNotice('Email verified and password updated. You can now sign in.');
    navigate('/login');
  }, [navigate]);

  const handleClearNotice = useCallback(() => setAuthNotice(null), []);
  const handleSignOut = useCallback(() => setSignedInEmail(null), []);

  if (authView) {
    return (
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
          onAuthenticated={handleAuthenticated}
          onSignOut={handleSignOut}
        />
      </Suspense>
    );
  }

  return (
    <LandingPage
      signedInEmail={signedInEmail}
      onNavigateLogin={handleOpenLogin}
    />
  );
}

export default App;
