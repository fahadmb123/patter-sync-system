// [hooks] Generic timed state hook shared by clipboard and download notices

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Stores a transient value that automatically resets to null after `timeoutMs`.
 */
export function useTransientState<T>(timeoutMs: number) {
  const [value, setValue] = useState<T | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const trigger = useCallback(
    (nextValue: T) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      setValue(nextValue);
      timerRef.current = window.setTimeout(() => {
        setValue(null);
      }, timeoutMs);
    },
    [timeoutMs],
  );

  return { value, trigger };
}
