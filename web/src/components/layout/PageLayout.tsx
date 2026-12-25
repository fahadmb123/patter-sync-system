// [layout] Reusable top-level page shell for all web routes

import { Suspense, lazy, useCallback, useState, type ReactNode } from 'react';
import { AmbientBackdrop } from './AmbientBackdrop';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

const AuthModal = lazy(() => import('../auth/AuthModal'));

interface PageLayoutProps {
  children: ReactNode;
}

/**
 * Persistent web shell combining Bloom ambient orbs, morphing navbar, auth modal, main stage, and footer.
 */
export function PageLayout({ children }: PageLayoutProps) {
  const [authOpen, setAuthOpen] = useState(false);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);

  const handleOpenAuth = useCallback(() => setAuthOpen(true), []);
  const handleCloseAuth = useCallback(() => setAuthOpen(false), []);
  const handleSignOut = useCallback(() => setSignedInEmail(null), []);

  return (
    <div id="top" className="relative min-h-screen w-full overflow-x-clip flex flex-col">
      <AmbientBackdrop />
      <Navbar signedInEmail={signedInEmail} onOpenAuth={handleOpenAuth} />

      <main className="relative z-10 w-full flex flex-col items-center">
        {children}
      </main>

      <Footer />

      <Suspense fallback={null}>
        <AuthModal
          open={authOpen}
          signedInEmail={signedInEmail}
          onClose={handleCloseAuth}
          onAuthenticated={setSignedInEmail}
          onSignOut={handleSignOut}
        />
      </Suspense>
    </div>
  );
}
