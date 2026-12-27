import { useTransientState } from '../../../shared/hooks';

export function useDownloadNotice(timeoutMs = 2600) {
  const { value: downloadNote, trigger: triggerDownload } =
    useTransientState<string>(timeoutMs);

  return { downloadNote, triggerDownload };
}
