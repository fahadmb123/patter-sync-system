import { useCallback, useEffect, useRef, useState } from 'react';
import { pingHealthEndpoint } from '../lib/authApi';

const HEALTH_RETRY_INTERVAL_MS = 3000;
const HEALTH_MAX_WAIT_MS = 75_000;
const EXTENDED_MESSAGE_DELAY_MS = 2500;
const MESSAGE_CYCLE_INTERVAL_MS = 4500;

const WAKE_STATUS_MESSAGES = [
  'Establishing a secure connection...',
  'Preparing your workspace...',
  'Syncing your PatterSync services...',
  'Almost ready — hanging on for a moment...',
] as const;

const CONNECTION_FAILED_MESSAGE =
  "Can't connect right now. Check your internet connection and try again.";

function delayWithAbort(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.resolve();
  return new Promise((resolve) => {
    const onAbort = () => {
      window.clearTimeout(timerId);
      resolve();
    };
    const timerId = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

export function useServiceReadiness() {
  const [isWaking, setIsWaking] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const verifiedRef = useRef(false);
  const inFlightPromiseRef = useRef<Promise<boolean> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortControllerRef.current?.abort();
    };
  }, []);

  const ensureReady = useCallback((): Promise<boolean> => {
    if (verifiedRef.current) {
      return Promise.resolve(true);
    }

    if (inFlightPromiseRef.current) {
      return inFlightPromiseRef.current;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsWaking(true);
    setErrorMessage(null);
    setStatusMessage(null);

    let messageIndex = 0;
    let cycleTimerId: number | null = null;
    const delayTimerId = window.setTimeout(() => {
      if (!mountedRef.current || controller.signal.aborted) return;
      setStatusMessage(WAKE_STATUS_MESSAGES[0]);
      cycleTimerId = window.setInterval(() => {
        if (!mountedRef.current || controller.signal.aborted) return;
        messageIndex = (messageIndex + 1) % WAKE_STATUS_MESSAGES.length;
        setStatusMessage(WAKE_STATUS_MESSAGES[messageIndex]);
      }, MESSAGE_CYCLE_INTERVAL_MS);
    }, EXTENDED_MESSAGE_DELAY_MS);

    const stopMessageTimers = () => {
      window.clearTimeout(delayTimerId);
      if (cycleTimerId !== null) {
        window.clearInterval(cycleTimerId);
        cycleTimerId = null;
      }
    };

    const promise = (async (): Promise<boolean> => {
      const startedAt = Date.now();

      try {
        while (!controller.signal.aborted) {
          if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            if (mountedRef.current) {
              setIsVerified(false);
              setErrorMessage(CONNECTION_FAILED_MESSAGE);
            }
            return false;
          }

          const ok = await pingHealthEndpoint(controller.signal);
          if (controller.signal.aborted) {
            return false;
          }

          if (ok) {
            verifiedRef.current = true;
            if (mountedRef.current) {
              setIsVerified(true);
              setErrorMessage(null);
            }
            return true;
          }

          const elapsed = Date.now() - startedAt;
          const remaining = HEALTH_MAX_WAIT_MS - elapsed;
          if (remaining <= 0) {
            if (mountedRef.current) {
              setIsVerified(false);
              setErrorMessage(CONNECTION_FAILED_MESSAGE);
            }
            return false;
          }

          await delayWithAbort(Math.min(HEALTH_RETRY_INTERVAL_MS, remaining), controller.signal);
        }

        return false;
      } finally {
        stopMessageTimers();
        inFlightPromiseRef.current = null;
        if (mountedRef.current) {
          setIsWaking(false);
          setStatusMessage(null);
        }
      }
    })();

    inFlightPromiseRef.current = promise;
    return promise;
  }, []);

  const retryCheck = useCallback((): Promise<boolean> => {
    verifiedRef.current = false;
    setIsVerified(false);
    setErrorMessage(null);
    return ensureReady();
  }, [ensureReady]);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  return {
    isWaking,
    isVerified,
    statusMessage,
    errorMessage,
    ensureReady,
    retryCheck,
    clearError,
  };
}
