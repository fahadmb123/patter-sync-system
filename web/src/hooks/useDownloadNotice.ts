import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Tracks transient download notice banners with automatic timeout cleanup.
 */
export function useDownloadNotice(timeoutMs = 2600) {
  const [downloadNote, setDownloadNote] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerDownload = useCallback(
    (artifact: string) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      setDownloadNote(artifact);
      timerRef.current = window.setTimeout(() => {
        setDownloadNote(null);
      }, timeoutMs);
    },
    [timeoutMs],
  );

  return { downloadNote, triggerDownload };
}
