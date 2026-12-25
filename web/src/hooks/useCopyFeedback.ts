import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Manages clipboard copying with timed transient confirmation state and cleanup.
 */
export function useCopyFeedback<T extends string = string>(timeoutMs = 1500) {
  const [copiedKey, setCopiedKey] = useState<T | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copy = useCallback(
    async (value: string, key: T) => {
      try {
        await navigator.clipboard?.writeText(value);
      } catch {
        // Ignore clipboard permissions errors in restricted preview contexts
      }

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      setCopiedKey(key);
      timerRef.current = window.setTimeout(() => {
        setCopiedKey(null);
      }, timeoutMs);
    },
    [timeoutMs],
  );

  return { copiedKey, copy };
}
