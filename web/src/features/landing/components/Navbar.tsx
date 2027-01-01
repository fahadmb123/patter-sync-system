import { useEffect, useRef, useState } from 'react';
import logo from '../../../assets/logo-full.png';
import { GitHubIcon } from '../../../shared/components/ui';
import { useAuthStore, useSignOutMutation } from '../../auth';
import { NAV_LINKS, SITE_LINKS } from '../data';
import { useNavbarScroll } from '../hooks';

export function Navbar({ onOpenAuth }: { onOpenAuth?: () => void }) {
  const [open, setOpen] = useState(false);
  const { scrolled } = useNavbarScroll();
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const signedIn = useAuthStore(s => s.isAuthenticated);
  const signOut = useSignOutMutation();

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia('(min-width: 1101px)');
    const close = () => setOpen(false);
    function outside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) close();
    }
    document.addEventListener('pointerdown', outside);
    desktop.addEventListener('change', close);
    return () => {
      document.removeEventListener('pointerdown', outside);
      desktop.removeEventListener('change', close);
    };
  }, [open]);

  return (
    <header className="site-head" ref={header} data-floating={scrolled}
      onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={e => {
        if (open && e.key === 'Escape') {
          setOpen(false);
          toggle.current?.focus();
        }
      }}>
      <div className="frame nav-row">
        <a href="#top" onClick={() => setOpen(false)}><img src={logo} alt="PatterSync" /></a>
        <button ref={toggle} className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'}
          aria-controls="site-links" aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d={open ? 'M5 5l14 14M19 5L5 19' : 'M3 8h18M3 16h18'} />
          </svg>
        </button>
        <nav id="site-links" aria-label="Main" data-open={open} onClick={() => setOpen(false)}>
          {NAV_LINKS.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
          <a className="mobile-download" href="#releases">Download</a>
          <a href={SITE_LINKS.github} target="_blank" rel="noreferrer"><GitHubIcon /> GitHub</a>
        </nav>
        <div className="nav-actions" onClick={() => setOpen(false)}>
          {signedIn ? (
            <button disabled={signOut.isPending} onClick={() => signOut.mutate()}>Sign out</button>
          ) : (
            <a href="/login" onClick={e => {
              if (onOpenAuth) {
                e.preventDefault();
                onOpenAuth();
              }
            }}>Sign in</a>
          )}
          <a className="nav-download" href="#releases">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
            </svg>
            Download
          </a>
        </div>
      </div>
    </header>
  );
}
