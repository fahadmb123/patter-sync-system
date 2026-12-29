import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useState } from 'react';
import { GitHubIcon, MaterialIcon } from '../../../shared/components/ui';
import logoMark from '../../../assets/logo-mark.png';
import logoText from '../../../assets/logo-text.png';
import { useAuthStore, useSignOutMutation } from '../../auth';
import { NAV_LINKS, SITE_LINKS } from '../data';
import { useNavbarScroll } from '../hooks';

const NAVBAR_SPRING = {
  type: 'spring' as const,
  stiffness: 240,
  damping: 32,
  mass: 0.7,
};

interface NavLinksProps {
  variant: 'desktop' | 'mobile';
  onItemClick?: () => void;
}

function NavLinkList({ variant, onItemClick }: NavLinksProps) {
  const linkClass =
    variant === 'desktop'
      ? 'font-body font-bold text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change whitespace-nowrap'
      : 'px-4 py-2.5 rounded-xl font-body font-bold text-label-lg text-on-surface hover:bg-surface/60 transition-colors duration-state-change';

  return (
    <>
      {NAV_LINKS.map((link) => (
        <a key={link.href} href={link.href} onClick={onItemClick} className={linkClass}>
          {link.label}
        </a>
      ))}
      <a
        href={SITE_LINKS.github}
        target="_blank"
        rel="noreferrer"
        onClick={onItemClick}
        className={`inline-flex items-center gap-gutter-xs ${linkClass}`}
      >
        {variant === 'desktop' && <GitHubIcon />}
        <span>GitHub</span>
      </a>
    </>
  );
}

interface AuthActionContentProps {
  isSignedIn: boolean;
}

function AuthActionContent({ isSignedIn }: AuthActionContentProps) {
  if (!isSignedIn) return <span>Sign In</span>;

  return (
    <>
      <MaterialIcon name="logout" className="text-[16px]" />
      <span>Sign Out</span>
    </>
  );
}

interface NavbarProps {
  onOpenAuth?: () => void;
}

export function Navbar({ onOpenAuth }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrolled, barWidth, padX, mobileMenuWidth } = useNavbarScroll();
  const isSignedIn = useAuthStore((s) => s.isAuthenticated);
  const signOutMutation = useSignOutMutation();

  function handleSignOut() {
    signOutMutation.mutate();
  }

  return (
    <MotionConfig reducedMotion="user">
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
            <a href="#top" className="inline-flex items-center gap-gutter-sm text-on-surface shrink-0">
              <motion.span
                initial={false}
                animate={{
                  borderRadius: scrolled ? 16 : 10,
                  boxShadow: scrolled
                    ? 'inset 0 1px 1px rgba(255,255,255,0.85), 0 8px 20px rgba(37,99,235,0.16)'
                    : 'inset 0 0 0 rgba(255,255,255,0), 0 0 0 rgba(37,99,235,0)',
                }}
                transition={NAVBAR_SPRING}
                className="inline-flex items-center justify-center w-8 h-8 bg-surface/95 border border-outline-variant/80"
              >
                <img src={logoMark} alt="" className="w-5 h-5 object-contain" />
              </motion.span>
              <img src={logoText} alt="PatterSync" className="h-[18px] w-auto object-contain" />
            </a>

            <div className="ml-auto flex items-center gap-gutter-md lg:gap-gutter-lg xl:gap-gutter-xl shrink-0">
              <nav
                aria-label="Site sections"
                className="hidden md:flex items-center gap-gutter-md lg:gap-gutter-lg xl:gap-gutter-xl"
              >
                <NavLinkList variant="desktop" />
              </nav>

              <div className="flex items-center gap-2">
                {isSignedIn ? (
                  <motion.button
                    type="button"
                    disabled={signOutMutation.isPending}
                    onClick={handleSignOut}
                    initial={false}
                    animate={{ borderRadius: scrolled ? 20 : 8 }}
                    transition={NAVBAR_SPRING}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 lg:px-5 2xl:px-6 py-2 font-body font-bold text-label-sm lg:text-label-lg glass-tier-3 text-on-surface hover:text-primary disabled:opacity-60 transition-colors duration-state-change whitespace-nowrap"
                  >
                    <AuthActionContent isSignedIn />
                  </motion.button>
                ) : (
                  onOpenAuth && (
                    <motion.a
                      href="/login"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenAuth();
                      }}
                      initial={false}
                      animate={{ borderRadius: scrolled ? 20 : 8 }}
                      transition={NAVBAR_SPRING}
                      className="hidden sm:inline-flex items-center gap-1.5 px-3.5 lg:px-5 2xl:px-6 py-2 font-body font-bold text-label-sm lg:text-label-lg glass-tier-3 text-on-surface hover:text-primary transition-colors duration-state-change whitespace-nowrap"
                    >
                      <AuthActionContent isSignedIn={false} />
                    </motion.a>
                  )
                )}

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
                  className="inline-flex items-center gap-gutter-xs px-4 lg:px-6 2xl:px-7 py-2 font-body font-bold text-label-sm sm:text-label-lg bg-primary text-on-primary"
                >
                  <span>Download</span>
                </motion.a>
              </div>

              <motion.button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                initial={false}
                animate={{ borderRadius: scrolled ? 18 : 8 }}
                transition={NAVBAR_SPRING}
                className={`md:hidden inline-flex items-center justify-center w-9 h-9 text-on-surface ${
                  scrolled ? 'glass-tier-3' : 'hover:bg-surface/60'
                }`}
              >
                <MaterialIcon name={menuOpen ? 'close' : 'menu'} className="text-[20px]" />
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
              <NavLinkList variant="mobile" onItemClick={() => setMenuOpen(false)} />
              {isSignedIn ? (
                <button
                  type="button"
                  disabled={signOutMutation.isPending}
                  onClick={() => {
                    setMenuOpen(false);
                    handleSignOut();
                  }}
                  className="sm:hidden mt-1 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl glass-tier-3 font-body font-bold text-label-lg text-on-surface hover:text-primary disabled:opacity-60 transition-colors duration-state-change"
                >
                  <AuthActionContent isSignedIn />
                </button>
              ) : (
                onOpenAuth && (
                  <a
                    href="/login"
                    onClick={(e) => {
                      e.preventDefault();
                      setMenuOpen(false);
                      onOpenAuth();
                    }}
                    className="sm:hidden mt-1 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl glass-tier-3 font-body font-bold text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change"
                  >
                    <AuthActionContent isSignedIn={false} />
                  </a>
                )
              )}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  );
}
