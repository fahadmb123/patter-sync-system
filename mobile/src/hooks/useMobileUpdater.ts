// [hooks] Native Android in-app APK updater state, live progress, and installer handoff

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  checkForUpdates,
  downloadAndInstallApkUpdate,
  installPendingApkUpdate,
  subscribeApkInstallStarted,
  type ApkDownloadProgress,
  type AvailableAppUpdate,
} from '../utils/checkForUpdates';

export type MobileUpdateStage =
  | 'idle'
  | 'available'
  | 'downloading'
  | 'permission_required'
  | 'installing'
  | 'error';

export interface MobileUpdaterState {
  availableUpdate: AvailableAppUpdate | null;
  updateStage: MobileUpdateStage;
  percent: number;
  bytesDownloaded: number;
  totalBytes: number;
  errorMessage: string | null;
  bannerOpen: boolean;
  checkNow: () => Promise<boolean>;
  startUpdate: () => Promise<void>;
  dismissBanner: () => void;
}

export function formatMobileProgressLabel(bytesDownloaded: number, totalBytes: number): string {
  const downloadedMb = (bytesDownloaded / (1024 * 1024)).toFixed(1);
  if (totalBytes > 0) {
    const totalMb = (totalBytes / (1024 * 1024)).toFixed(1);
    return `${downloadedMb} MB / ${totalMb} MB`;
  }
  if (bytesDownloaded > 0) {
    return `${downloadedMb} MB downloaded`;
  }
  return 'Starting download...';
}

export function useMobileUpdater(): MobileUpdaterState {
  const [availableUpdate, setAvailableUpdate] = useState<AvailableAppUpdate | null>(null);
  const [updateStage, setUpdateStage] = useState<MobileUpdateStage>('idle');
  const [percent, setPercent] = useState(0);
  const [bytesDownloaded, setBytesDownloaded] = useState(0);
  const [totalBytes, setTotalBytes] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const stageRef = useRef<MobileUpdateStage>('idle');
  stageRef.current = updateStage;

  useEffect(() => {
    let mounted = true;

    void checkForUpdates().then((result) => {
      if (!mounted || !result.hasUpdate) return;
      setAvailableUpdate(result);
      setUpdateStage((prev) => (prev === 'idle' || prev === 'error' ? 'available' : prev));
      setBannerDismissed(false);
    });

    const unsubscribeInstall = subscribeApkInstallStarted(() => {
      if (!mounted) return;
      setPercent(100);
      setErrorMessage(null);
      setUpdateStage('installing');
    });

    return () => {
      mounted = false;
      unsubscribeInstall();
    };
  }, []);

  const checkNow = useCallback(async (): Promise<boolean> => {
    const result = await checkForUpdates();
    if (!result.hasUpdate) return false;

    setAvailableUpdate(result);
    setErrorMessage(null);
    if (
      stageRef.current === 'idle' ||
      stageRef.current === 'error' ||
      stageRef.current === 'available'
    ) {
      setUpdateStage('available');
    }
    setBannerDismissed(false);
    return true;
  }, []);

  const startUpdate = useCallback(async (): Promise<void> => {
    const targetUpdate = availableUpdate;
    if (!targetUpdate) return;
    if (stageRef.current === 'downloading' || stageRef.current === 'installing') {
      return;
    }

    setBannerDismissed(false);
    setErrorMessage(null);

    if (stageRef.current === 'permission_required') {
      try {
        const result = await installPendingApkUpdate();
        if (result.installed) {
          setPercent(100);
          setUpdateStage('installing');
        } else if (result.permissionRequired) {
          setUpdateStage('permission_required');
        }
      } catch {
        setUpdateStage('error');
        setErrorMessage('Unable to launch the Android installer. Tap Update to retry.');
      }
      return;
    }

    setUpdateStage('downloading');
    setPercent(0);
    setBytesDownloaded(0);
    setTotalBytes(0);

    try {
      const result = await downloadAndInstallApkUpdate(
        targetUpdate.apkUrl,
        (progress: ApkDownloadProgress) => {
          setPercent(progress.percent);
          setBytesDownloaded(progress.bytesDownloaded);
          setTotalBytes(progress.totalBytes);
        },
      );

      setPercent(100);
      if (result.permissionRequired) {
        setUpdateStage('permission_required');
      } else {
        setUpdateStage('installing');
      }
    } catch {
      setUpdateStage('error');
      setErrorMessage('Unable to download the update. Check your connection and try again.');
    }
  }, [availableUpdate]);

  const dismissBanner = useCallback(() => {
    setBannerDismissed(true);
  }, []);

  return {
    availableUpdate,
    updateStage,
    percent,
    bytesDownloaded,
    totalBytes,
    errorMessage,
    bannerOpen: Boolean(availableUpdate && updateStage !== 'idle' && !bannerDismissed),
    checkNow,
    startUpdate,
    dismissBanner,
  };
}
