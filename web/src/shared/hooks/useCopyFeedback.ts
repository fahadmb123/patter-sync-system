import { useCallback } from 'react';
import { useTransientState } from './useTransientState';

export function useCopyFeedback<T extends string = string>(timeoutMs = 1500) {
  const { value: copiedKey, trigger } = useTransientState<T>(timeoutMs);

  const copy = useCallback(
    async (text: string, key: T) => {
      try {
        await navigator.clipboard?.writeText(text);
      } catch {}
      trigger(key);
    },
    [trigger],
  );

  return { copiedKey, copy };
}
