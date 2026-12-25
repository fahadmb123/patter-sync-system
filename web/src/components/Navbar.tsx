import { useEffect, useState } from 'react';

const NAV_LINKS = [
  { href: '#android-app', label: 'Android Mic' },
  { href: '#desktop-app', label: 'Desktop & Karthika' },
  { href: '#workflow', label: 'How It Works' },
  { href: '#releases', label: 'Releases' },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 24 : false,
  );

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 w-full transition-[padding] duration-300 ease-out ${
        scrolled
          ? 'pt-3 sm:pt-4 px-4 sm:px-6 lg:px-10 2xl:px-16'
          : 'pt-0 px-0'
      }`}
    >
      <div
        className={`w-full mx-auto transition-all duration-300 ease-out ${
          scrolled
            ? 'max-w-[1360px] 2xl:max-w-[1512px] rounded-full glass-tier-2'
            : 'max-w-full rounded-none bg-surface/40 backdrop-blur-md border-b border-outline/30 shadow-none'
        }`}
      >
        <div
          className={`w-full mx-auto flex items-center justify-between gap-gutter-sm sm:gap-gutter-md transition-all duration-300 ease-out ${
            scrolled
              ? 'px-4 sm:px-gutter-lg py-2 sm:py-2.5'
              : 'max-w-[1440px] 2xl:max-w-[1640px] px-4 sm:px-6 lg:px-10 2xl:px-16 py-3.5 sm:py-4'
          }`}
        >
          <a href="#top" className="inline-flex items-center gap-gutter-sm text-on-surface shrink-0">
            <span
              className={`inline-flex items-center justify-center w-8 h-8 transition-all duration-300 ease-out bg-primary text-on-primary ${
                scrolled ? 'rounded-full btn-sapphire' : 'rounded-lg'
              }`}
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12h3l2.5-6 4 12 3.5-8 2.5 2H22" />
              </svg>
            </span>
            <span className="font-headline text-title-md text-on-surface tracking-tight">
              PatterSync
            </span>
          </a>

          <nav aria-label="Site sections" className="hidden md:flex items-center gap-gutter-lg xl:gap-gutter-xl">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-body text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}

            <a
              href="https://github.com/fahadmb123/patter-sync-system"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-gutter-xs font-body text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change whitespace-nowrap"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
              <span>GitHub</span>
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#download"
              className={`inline-flex items-center gap-gutter-xs px-4 py-2 font-body text-label-sm sm:text-label-lg transition-all duration-300 ease-out bg-primary text-on-primary ${
                scrolled
                  ? 'rounded-full btn-sapphire sm:px-gutter-md'
                  : 'rounded-lg hover:bg-primary-hover'
              }`}
            >
              <span>Download</span>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`md:hidden inline-flex items-center justify-center w-9 h-9 text-on-surface transition-all duration-300 ease-out ${
                scrolled
                  ? 'rounded-full glass-tier-3'
                  : 'rounded-lg hover:bg-surface/60'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {menuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile sections"
          className={`md:hidden mt-2 glass-tier-2 p-3 flex flex-col gap-1 transition-all duration-300 ${
            scrolled
              ? 'mx-auto max-w-[1360px] rounded-2xl'
              : 'mx-4 rounded-xl'
          }`}
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="px-4 py-2.5 rounded-xl font-body text-label-lg text-on-surface hover:bg-surface/60 transition-colors duration-state-change"
            >
              {link.label}
            </a>
          ))}
          <a
            href="https://github.com/fahadmb123/patter-sync-system"
            target="_blank"
            rel="noreferrer"
            onClick={() => setMenuOpen(false)}
            className="px-4 py-2.5 rounded-xl font-body text-label-lg text-on-surface hover:bg-surface/60 transition-colors duration-state-change"
          >
            GitHub
          </a>
        </nav>
      )}
    </header>
  );
}
