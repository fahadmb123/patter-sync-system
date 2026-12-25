// [hooks] Cleanup-safe transient state hook for timed badges and spinners

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Stores a temporary value that resets to `null` after `timeoutMs` and cleans up on unmount.
 */
export function useTransientState<T>(timeoutMs = 1400) {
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

  const clear = useCallback(() => {
    clearTimer();
    setValue(null);
  }, [clearTimer]);

  return { value, trigger, clear };
}
