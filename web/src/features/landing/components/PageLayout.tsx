import type { ReactNode } from 'react';
import { Footer } from './Footer';
import { Navbar } from './Navbar';
import './landing.css';

interface PageLayoutProps {
  onOpenAuth?: () => void;
  children: ReactNode;
}

export function PageLayout({ onOpenAuth, children }: PageLayoutProps) {
  return (
    <div id="top" className="landing">
      <Navbar onOpenAuth={onOpenAuth} />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
