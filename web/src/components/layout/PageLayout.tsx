// [layout] Reusable top-level page shell for public landing sections

import type { ReactNode } from 'react';
import { AmbientBackdrop } from './AmbientBackdrop';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

interface PageLayoutProps {
  signedInEmail?: string | null;
  onOpenAuth?: () => void;
  onSignOut?: () => void;
  children: ReactNode;
}

/**
 * Persistent web shell combining Bloom ambient orbs, morphing navbar, main stage, and footer.
 */
export function PageLayout({
  signedInEmail,
  onOpenAuth,
  onSignOut,
  children,
}: PageLayoutProps) {
  return (
    <div id="top" className="relative min-h-screen w-full overflow-x-clip flex flex-col">
      <AmbientBackdrop />
      <Navbar
        signedInEmail={signedInEmail}
        onOpenAuth={onOpenAuth}
        onSignOut={onSignOut}
      />

      <main className="relative z-10 w-full flex flex-col items-center">
        {children}
      </main>

      <Footer />
    </div>
  );
}
