// [hooks] Shared clipboard copy hook with cleanup-safe confirmation key

import { useCallback } from 'react';
import { copyToClipboard } from '../lib/bridge';
import { useTransientState } from './useTransientState';

/**
 * Copies text via the mobile bridge and exposes the active feedback key.
 */
export function useCopyFeedback<T extends string = string>(timeoutMs = 1400) {
  const { value: copiedKey, trigger } = useTransientState<T>(timeoutMs);

  const copy = useCallback(
    async (text: string, key: T) => {
      await copyToClipboard(text);
      trigger(key);
    },
    [trigger],
  );

  return { copiedKey, copy };
}
