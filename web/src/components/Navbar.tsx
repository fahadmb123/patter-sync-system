import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const NAV_LINKS = [
  { href: '#android-app', label: 'Android Mic' },
  { href: '#desktop-app', label: 'Desktop & Karthika' },
  { href: '#workflow', label: 'How It Works' },
  { href: '#releases', label: 'Releases' },
];

const NAVBAR_SPRING = {
  type: 'spring' as const,
  stiffness: 240,
  damping: 32,
  mass: 0.7,
};

function getClientWidth(): number {
  if (typeof document === 'undefined') return 1280;
  return document.documentElement.clientWidth || window.innerWidth;
}

function getNavbarGeometry(viewportWidth: number, scrolled: boolean) {
  const edgePad =
    viewportWidth >= 1536
      ? 64
      : viewportWidth >= 1024
        ? 40
        : viewportWidth >= 640
          ? 24
          : 16;

  const contentCap = viewportWidth >= 1536 ? 1512 : 1360;
  const contentWidth = Math.min(contentCap, viewportWidth - edgePad * 2);
  const flushPadX = Math.max(16, (viewportWidth - contentWidth) / 2);

  if (!scrolled) {
    return {
      barWidth: viewportWidth,
      padX: flushPadX,
      mobileMenuWidth: Math.max(280, viewportWidth - 32),
    };
  }

  const pillInset = viewportWidth >= 640 ? 24 : 12;
  const pillPadX = viewportWidth >= 640 ? 24 : 16;
  const barWidth = Math.max(
    280,
    Math.min(contentWidth + pillPadX * 2, viewportWidth - pillInset * 2),
  );

  return {
    barWidth,
    padX: pillPadX,
    mobileMenuWidth: barWidth,
  };
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 28 : false,
  );
  const [viewportWidth, setViewportWidth] = useState<number>(getClientWidth);

  useEffect(() => {
    function handleScroll() {
      const y = window.scrollY;
      setScrolled((prev) => (prev ? y > 10 : y > 32));
    }
    function handleResize() {
      setViewportWidth(getClientWidth());
    }

    handleScroll();
    handleResize();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const { barWidth, padX, mobileMenuWidth } = getNavbarGeometry(
    viewportWidth,
    scrolled,
  );

  return (
    <MotionConfig reducedMotion="user">
      {/* Spacer preserves exact document height so fixed header never shifts layout on scroll */}
      <div className="h-[62px] sm:h-[66px] w-full shrink-0" aria-hidden="true" />

      <header className="fixed top-0 left-0 right-0 z-30 w-full flex flex-col items-center pointer-events-none">
        <motion.div
          initial={false}
          animate={{
            y: scrolled ? 14 : 0,
            width: barWidth,
            borderRadius: scrolled ? 30 : 0,
            backgroundColor: scrolled
              ? 'rgba(255, 255, 255, 0.72)'
              : 'rgba(255, 255, 255, 0.48)',
            borderColor: scrolled
              ? 'rgba(255, 255, 255, 0.90)'
              : 'rgba(203, 213, 225, 0.35)',
            boxShadow: scrolled
              ? 'inset 0 1px 2px rgba(255, 255, 255, 0.96), 0 20px 50px rgba(15, 23, 42, 0.08)'
              : 'inset 0 0 0 rgba(255, 255, 255, 0), 0 1px 0 rgba(203, 213, 225, 0.25)',
          }}
          transition={NAVBAR_SPRING}
          style={{
            backdropFilter: 'blur(28px) saturate(190%)',
            WebkitBackdropFilter: 'blur(28px) saturate(190%)',
            borderStyle: 'solid',
            borderWidth: 1,
            willChange: 'transform, width, border-radius',
          }}
          className="pointer-events-auto"
        >
          <motion.div
            initial={false}
            animate={{
              paddingTop: scrolled ? 9 : 13,
              paddingBottom: scrolled ? 9 : 13,
              paddingLeft: padX,
              paddingRight: padX,
            }}
            transition={NAVBAR_SPRING}
            className="w-full flex items-center justify-between gap-gutter-md"
          >
            {/* Left: Brand Wordmark */}
            <a href="#top" className="inline-flex items-center gap-gutter-sm text-on-surface shrink-0">
              <motion.span
                initial={false}
                animate={{
                  borderRadius: scrolled ? 16 : 8,
                  boxShadow: scrolled
                    ? 'inset 0 1px 1px rgba(255,255,255,0.45), 0 8px 20px rgba(37,99,235,0.30)'
                    : 'inset 0 0 0 rgba(255,255,255,0), 0 0 0 rgba(37,99,235,0)',
                }}
                transition={NAVBAR_SPRING}
                className="inline-flex items-center justify-center w-8 h-8 bg-primary text-on-primary"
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
              </motion.span>
              <span className="font-headline font-extrabold text-title-md text-on-surface tracking-[-0.02em]">
                PatterSync
              </span>
            </a>

            {/* Right: Navigation Links + Download CTA */}
            <div className="ml-auto flex items-center gap-gutter-md lg:gap-gutter-lg xl:gap-gutter-xl shrink-0">
              <nav
                aria-label="Site sections"
                className="hidden md:flex items-center gap-gutter-md lg:gap-gutter-lg xl:gap-gutter-xl"
              >
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="font-body font-bold text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change whitespace-nowrap"
                  >
                    {link.label}
                  </a>
                ))}

                <a
                  href="https://github.com/fahadmb123/patter-sync-system"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-gutter-xs font-body font-bold text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change whitespace-nowrap"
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

              <motion.a
                href="#download"
                initial={false}
                animate={{
                  borderRadius: scrolled ? 20 : 8,
                  boxShadow: scrolled
                    ? 'inset 0 1px 1px rgba(255,255,255,0.45), 0 10px 26px rgba(37,99,235,0.32)'
                    : 'inset 0 0 0 rgba(255,255,255,0), 0 0 0 rgba(37,99,235,0)',
                }}
                whileHover={{ backgroundColor: '#1E40AF' }}
                transition={NAVBAR_SPRING}
                className="inline-flex items-center gap-gutter-xs px-4 py-2 font-body text-label-sm sm:text-label-lg bg-primary text-on-primary"
              >
                <span>Download</span>
              </motion.a>

              <motion.button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                initial={false}
                animate={{
                  borderRadius: scrolled ? 18 : 8,
                }}
                transition={NAVBAR_SPRING}
                className={`md:hidden inline-flex items-center justify-center w-9 h-9 text-on-surface ${
                  scrolled ? 'glass-tier-3' : 'hover:bg-surface/60'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {menuOpen ? 'close' : 'menu'}
                </span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              aria-label="Mobile sections"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: scrolled ? 22 : 8, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={NAVBAR_SPRING}
              style={{ width: mobileMenuWidth }}
              className="pointer-events-auto md:hidden glass-tier-2 rounded-2xl p-3 flex flex-col gap-1"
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
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  );
}
