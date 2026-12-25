// [hooks] Transient download banner notice hook

import { useTransientState } from './useTransientState';

/**
 * Tracks a temporary download notice string that clears automatically.
 */
export function useDownloadNotice(timeoutMs = 2600) {
  const { value: downloadNote, trigger: triggerDownload } =
    useTransientState<string>(timeoutMs);

  return { downloadNote, triggerDownload };
}
