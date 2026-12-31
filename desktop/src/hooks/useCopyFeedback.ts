// [hooks] Clipboard copy hook with cleanup-safe confirmation key for desktop screens

import { useCallback } from 'react';
import { copyToClipboard, type RichClipboardOptions } from '../lib/bridge';
import { useTransientState } from './useTransientState';

/**
 * Copies text through the desktop bridge and tracks which trigger key was copied.
 */
export function useCopyFeedback<T extends string = string>(timeoutMs = 1500) {
  const { value: copiedKey, trigger } = useTransientState<T>(timeoutMs);

  const copy = useCallback(
    async (text: string, key: T, options?: RichClipboardOptions) => {
      if (!text) return;
      await copyToClipboard(text, options);
      trigger(key);
    },
    [trigger],
  );

  return { copiedKey, copy };
}
