// [hooks] Shared Desktop auto-updater state, live progress, and automatic restart controller

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  checkDesktopUpdates,
  downloadDesktopUpdate,
  installDesktopUpdate,
  subscribeDesktopUpdateStatus,
  type DesktopUpdateStatus,
} from '../lib/bridge';

const AUTO_RESTART_DELAY_MS = 1500;

export interface DesktopUpdaterState {
  updateState: DesktopUpdateStatus | null;
  checkingUpdates: boolean;
  bannerOpen: boolean;
  checkForUpdates: () => Promise<DesktopUpdateStatus>;
  startUpdateDownload: () => Promise<boolean>;
  installUpdateNow: () => Promise<boolean>;
  dismissBanner: () => void;
}

export function useDesktopUpdater(): DesktopUpdaterState {
  const [updateState, setUpdateState] = useState<DesktopUpdateStatus | null>(null);
  const [checkingUpdates, setCheckingUpdates] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const downloadStartedRef = useRef(false);
  const restartTimerRef = useRef<number | null>(null);
  const restartTriggeredRef = useRef(false);

  const applyStatusUpdate = useCallback((next: DesktopUpdateStatus) => {
    setUpdateState(next);

    if (next.status === 'update-available') {
      downloadStartedRef.current = false;
      setDismissed(false);
      return;
    }

    if (next.status === 'downloading') {
      downloadStartedRef.current = true;
      setDismissed(false);
      return;
    }

    if (next.status === 'downloaded') {
      setDismissed(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const unsubscribe = subscribeDesktopUpdateStatus((status) => {
      if (!active) return;
      applyStatusUpdate(status);
    });

    void checkDesktopUpdates().then((status) => {
      if (!active) return;
      if (status.status !== 'error') {
        applyStatusUpdate(status);
      }
    });

    return () => {
      active = false;
      unsubscribe();
      if (restartTimerRef.current !== null) {
        window.clearTimeout(restartTimerRef.current);
        restartTimerRef.current = null;
      }
    };
  }, [applyStatusUpdate]);

  useEffect(() => {
    if (updateState?.status !== 'downloaded') return;
    if (restartTriggeredRef.current) return;

    restartTriggeredRef.current = true;
    restartTimerRef.current = window.setTimeout(() => {
      restartTimerRef.current = null;
      void installDesktopUpdate();
    }, AUTO_RESTART_DELAY_MS);
  }, [updateState?.status]);

  const checkForUpdates = useCallback(async (): Promise<DesktopUpdateStatus> => {
    setCheckingUpdates(true);
    try {
      const result = await checkDesktopUpdates();
      applyStatusUpdate(result);
      return result;
    } finally {
      setCheckingUpdates(false);
    }
  }, [applyStatusUpdate]);

  const startUpdateDownload = useCallback(async (): Promise<boolean> => {
    downloadStartedRef.current = true;
    setDismissed(false);
    setUpdateState((prev) => ({
      status: 'downloading',
      currentVersion: prev?.currentVersion ?? '1.1.0',
      latestVersion: prev?.latestVersion,
      releaseNotes: prev?.releaseNotes,
      percent: 0,
      bytesTransferred: 0,
      totalBytes: 0,
    }));
    return downloadDesktopUpdate();
  }, []);

  const installUpdateNow = useCallback(async (): Promise<boolean> => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    restartTriggeredRef.current = true;
    return installDesktopUpdate();
  }, []);

  const dismissBanner = useCallback(() => {
    setDismissed(true);
  }, []);

  const bannerVisibleStatus =
    updateState?.status === 'update-available' ||
    updateState?.status === 'downloading' ||
    updateState?.status === 'downloaded' ||
    (downloadStartedRef.current && updateState?.status === 'error');

  return {
    updateState,
    checkingUpdates,
    bannerOpen: Boolean(bannerVisibleStatus && !dismissed),
    checkForUpdates,
    startUpdateDownload,
    installUpdateNow,
    dismissBanner,
  };
}
