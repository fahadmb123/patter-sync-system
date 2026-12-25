// [hooks] Cleanup-safe timed state hook for desktop feedback indicators

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Holds a temporary state value that automatically resets to `null` after `timeoutMs`.
 */
export function useTransientState<T>(timeoutMs = 1500) {
  const [value, setValue] = useState<T | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const trigger = useCallback(
    (nextValue: T) => {
      clearTimer();
      setValue(nextValue);
      timerRef.current = window.setTimeout(() => {
        setValue(null);
        timerRef.current = null;
      }, timeoutMs);
    },
    [clearTimer, timeoutMs],
  );

  return { value, trigger };
}
