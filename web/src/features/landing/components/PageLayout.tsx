import type { ReactNode } from 'react';
import { AmbientBackdrop } from '../../../shared/components/layout';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

interface PageLayoutProps {
  onOpenAuth?: () => void;
  children: ReactNode;
}

export function PageLayout({ onOpenAuth, children }: PageLayoutProps) {
  return (
    <div id="top" className="relative min-h-screen w-full overflow-x-clip flex flex-col">
      <AmbientBackdrop />
      <Navbar onOpenAuth={onOpenAuth} />

      <main className="relative z-10 w-full flex flex-col items-center">
        {children}
      </main>

      <Footer />
    </div>
  );
}
