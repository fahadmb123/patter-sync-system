// [hooks] Clipboard copy hook with timed confirmation state

import { useCallback } from 'react';
import { useTransientState } from './useTransientState';

/**
 * Copies text to the clipboard and exposes the active confirmation key.
 */
export function useCopyFeedback<T extends string = string>(timeoutMs = 1500) {
  const { value: copiedKey, trigger } = useTransientState<T>(timeoutMs);

  const copy = useCallback(
    async (text: string, key: T) => {
      try {
        await navigator.clipboard?.writeText(text);
      } catch {
        // Ignore clipboard errors in restricted browser previews
      }
      trigger(key);
    },
    [trigger],
  );

  return { copiedKey, copy };
}
