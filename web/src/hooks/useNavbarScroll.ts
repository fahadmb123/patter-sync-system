// [hooks] Scroll hysteresis and responsive viewport width hook for Navbar

import { useEffect, useState } from 'react';

export interface NavbarGeometry {
  barWidth: number;
  padX: number;
  mobileMenuWidth: number;
}

function getClientWidth(): number {
  if (typeof document === 'undefined') return 1280;
  return document.documentElement.clientWidth || window.innerWidth;
}

function computeNavbarGeometry(
  viewportWidth: number,
  scrolled: boolean,
): NavbarGeometry {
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

/**
 * Tracks scroll hysteresis and responsive viewport geometry for the morphing navbar.
 */
export function useNavbarScroll() {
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

  return {
    scrolled,
    ...computeNavbarGeometry(viewportWidth, scrolled),
  };
}
