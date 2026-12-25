// [hooks] Keyboard Escape handler and background scroll lock for modal overlays

import { useEffect } from 'react';

/**
 * Closes an open overlay on Escape and prevents background scroll while visible.
 */
export function useOverlayBehavior(active: boolean, onClose: () => void): void {
  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [active, onClose]);
}
