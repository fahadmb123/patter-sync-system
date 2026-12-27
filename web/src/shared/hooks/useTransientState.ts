import { useCallback, useEffect, useRef, useState } from 'react';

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
