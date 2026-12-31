import { useCallback, useEffect, useState } from 'react';
import { DevicePairingCard } from '../components/settings';
import {
  ActionButton,
  BrandLogo,
  formatDesktopProgressLabel,
  GlassCard,
  MaterialIcon,
  PageHeader,
  PaneHeader,
  SegmentedControl,
  ToggleSwitch,
} from '../components/ui';
import {
  DEFAULT_OUTPUT_OPTIONS,
  type CopyModeOption,
} from '../data/desktopConfig';
import { useTransientState } from '../hooks';
import {
  chooseStorageFolder,
  formatByteSize,
  getAutoCopy,
  getDesktopVersion,
  getLegacyCopyMode,
  getStorageEstimate,
  getStorageLocation,
  hasStorageFolderBridge,
  isElectronRuntime,
  openStorageFolder,
  requestPersistentStorage,
  setAutoCopy as persistAutoCopy,
  setLegacyCopyMode,
  type DesktopUpdateStatus,
  type StorageEstimateInfo,
} from '../lib/bridge';
import { syncTranscriptFolderBackups } from '../storage/transcriptDb';

interface SettingsPageProps {
  sessionId: string;
  isSocketConnected: boolean;
  isMobileConnected: boolean;
  isMobileActive: boolean;
  copiedCode: boolean;
  userEmail?: string;
  updateState: DesktopUpdateStatus | null;
  checkingUpdates: boolean;
  onCopyCode: () => void;
  onNewCode: () => void;
  onCheckForUpdates: () => Promise<DesktopUpdateStatus>;
  onStartUpdate: () => Promise<boolean>;
  onInstallUpdate: () => Promise<boolean>;
  onLogOut: () => void;
}

const EMPTY_STORAGE_INFO: StorageEstimateInfo = {
  usageBytes: 0,
  quotaBytes: 0,
  persisted: false,
  supported: false,
};

export function SettingsPage({
  sessionId,
  isSocketConnected,
  isMobileConnected,
  isMobileActive,
  copiedCode,
  userEmail,
  updateState,
  checkingUpdates,
  onCopyCode,
  onNewCode,
  onCheckForUpdates,
  onStartUpdate,
  onInstallUpdate,
  onLogOut,
}: SettingsPageProps) {
  const [legacyMode, setLegacyMode] = useState(() => getLegacyCopyMode());
  const [autoCopy, setAutoCopyState] = useState(() => getAutoCopy());
  const [storagePath, setStoragePath] = useState('');
  const [storageInfo, setStorageInfo] = useState<StorageEstimateInfo>(EMPTY_STORAGE_INFO);
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const [appVersion, setAppVersion] = useState('1.1.0');
  const electronAvailable = isElectronRuntime();
  const folderBridgeReady = hasStorageFolderBridge();

  const { value: folderChanged, trigger: triggerFolderChanged } = useTransientState<boolean>(1600);
  const { value: checkedUpdates, trigger: triggerUpdates } = useTransientState<boolean>(2200);

  useEffect(() => {
    let active = true;
    void (async () => {
      await requestPersistentStorage();
      const [location, estimate, version] = await Promise.all([
        getStorageLocation(),
        getStorageEstimate(),
        getDesktopVersion(),
      ]);
      if (!active) return;
      setStoragePath(location);
      setStorageInfo(estimate);
      setAppVersion(version);
    })();

    return () => {
      active = false;
    };
  }, []);

  const handleOutputModeChange = useCallback((next: CopyModeOption) => {
    const isKarthika = next === 'karthika';
    setLegacyMode(isKarthika);
    setLegacyCopyMode(isKarthika);
  }, []);

  const handleAutoCopyToggle = useCallback((enabled: boolean) => {
    setAutoCopyState(enabled);
    persistAutoCopy(enabled);
  }, []);

  const handleChangeFolder = useCallback(async () => {
    if (!hasStorageFolderBridge()) {
      setStorageNotice('Restart PatterSync Desktop to load the updated folder picker.');
      return;
    }
    setStorageNotice(null);
    const chosen = await chooseStorageFolder();
    if (!chosen) return;
    setStoragePath(chosen);
    triggerFolderChanged(true);
    void syncTranscriptFolderBackups();
  }, [triggerFolderChanged]);

  const handleOpenFolder = useCallback(async () => {
    if (!hasStorageFolderBridge()) {
      setStorageNotice('Restart PatterSync Desktop to open the storage folder.');
      return;
    }
    setStorageNotice(null);
    await syncTranscriptFolderBackups();
    const opened = await openStorageFolder();
    if (!opened) {
      setStorageNotice('Unable to open folder in File Explorer.');
    }
  }, []);

  const handleCheckForUpdates = useCallback(async () => {
    if (checkingUpdates) return;
    const result = await onCheckForUpdates();
    if (result.status === 'up-to-date') {
      triggerUpdates(true);
    }
  }, [checkingUpdates, onCheckForUpdates, triggerUpdates]);

  return (
    <main className="relative z-10 flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden desktop-scroll flex flex-col py-1 sm:py-gutter-sm pb-4 sm:pb-gutter-lg px-0.5 sm:px-2">
      <div className="w-full max-w-6xl 2xl:max-w-[1440px] flex flex-col gap-4 xl:gap-5">
        <PageHeader title="Settings & Pairing" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
          <GlassCard
            as="article"
            variant="tier-2"
            className="lg:col-span-2 rounded-xl p-5 xl:p-6 flex flex-col gap-4"
          >
            <PaneHeader title="Device Pairing" />

            <DevicePairingCard
              sessionId={sessionId}
              isSocketConnected={isSocketConnected}
              isMobileConnected={isMobileConnected}
              isMobileActive={isMobileActive}
              copiedCode={copiedCode}
              onCopyCode={onCopyCode}
              onNewCode={onNewCode}
            />
          </GlassCard>

          <GlassCard
            as="article"
            variant="tier-2"
            className="lg:col-span-2 rounded-xl p-5 xl:p-6 flex flex-col gap-4"
          >
            <PaneHeader
              title="Storage Location"
              badge={
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-body font-semibold text-[11px] ${
                    storageInfo.persisted
                      ? 'bg-emerald-container text-on-emerald-container'
                      : 'glass-tier-3 text-on-surface-variant'
                  }`}
                >
                  <MaterialIcon name="hard_drive" className="text-[13px]" />
                  <span>{storageInfo.persisted ? 'Persistent' : 'On-Device'}</span>
                </span>
              }
            />

            <div className="rounded-lg glass-tier-3 px-3.5 py-2.5 flex items-center justify-between gap-3">
              <span className="font-mono text-mono-sm text-on-surface break-all select-all">
                {storagePath || 'Loading path...'}
              </span>
              {folderChanged && (
                <span className="font-body font-semibold text-label-sm text-primary shrink-0">
                  Updated
                </span>
              )}
            </div>

            {storageNotice && (
              <p className="font-body font-medium text-label-sm text-error">{storageNotice}</p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2 text-on-surface-variant font-body text-label-sm">
                <span className="tabular-nums">
                  {storageInfo.supported
                    ? `IndexedDB: ${formatByteSize(storageInfo.usageBytes)} used of ${formatByteSize(storageInfo.quotaBytes)}`
                    : 'IndexedDB active on this device'}
                </span>
                {electronAvailable && !folderBridgeReady && (
                  <>
                    <span aria-hidden="true">&bull;</span>
                    <span className="text-error font-medium">
                      Restart Electron app to activate folder controls
                    </span>
                  </>
                )}
                {electronAvailable && folderBridgeReady && (
                  <>
                    <span aria-hidden="true">&bull;</span>
                    <span>Saved sessions also export as .txt and .json files</span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 ml-auto">
                <ActionButton
                  variant="glass"
                  size="sm"
                  disabled={!electronAvailable}
                  icon={<MaterialIcon name="drive_file_move" className="text-[16px]" />}
                  onClick={handleChangeFolder}
                >
                  Change Folder
                </ActionButton>
                <ActionButton
                  variant="primary"
                  size="sm"
                  disabled={!electronAvailable}
                  icon={<MaterialIcon name="folder_open" className="text-[16px]" />}
                  onClick={handleOpenFolder}
                >
                  Open Folder
                </ActionButton>
              </div>
            </div>
          </GlassCard>

          <GlassCard
            as="article"
            variant="tier-2"
            className="lg:col-span-2 rounded-xl p-5 xl:p-6 flex flex-col justify-between gap-4"
          >
            <PaneHeader title="Output & Clipboard" />

            <SegmentedControl
              fullWidth
              options={DEFAULT_OUTPUT_OPTIONS}
              value={legacyMode ? 'karthika' : 'unicode'}
              onChange={handleOutputModeChange}
              ariaLabel="Default copy format"
            />

            <div className="pt-2 border-t border-surface/75">
              <ToggleSwitch
                checked={autoCopy}
                onChange={handleAutoCopyToggle}
                label="Auto-copy transcripts"
              />
            </div>
          </GlassCard>

          <GlassCard
            as="article"
            variant="tier-2"
            className="lg:col-span-2 rounded-xl p-5 xl:p-6 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <PaneHeader
                title="Account & Session"
                badge={
                  <span className="inline-flex items-center gap-1 text-on-emerald-container bg-emerald-container px-2.5 py-0.5 rounded-full font-body font-semibold text-[11px]">
                    Active Session
                  </span>
                }
              />
              <span className="font-body text-label-sm text-on-surface-variant">
                Signed in as{' '}
                <strong className="text-on-surface">{userEmail || 'Synced Account'}</strong>
              </span>
            </div>

            <ActionButton
              variant="danger-hover"
              size="md"
              icon={<MaterialIcon name="logout" className="text-[16px]" />}
              onClick={onLogOut}
            >
              Sign Out
            </ActionButton>
          </GlassCard>

          <GlassCard
            as="article"
            variant="tier-2"
            className="lg:col-span-2 rounded-xl p-5 xl:p-6 flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3.5">
                <BrandLogo size="md" subtitle="Desktop Companion" />
                <span className="font-mono text-mono-sm px-3 py-1 rounded-full glass-tier-3 text-on-surface-variant tabular-nums">
                  v{appVersion}
                </span>
                {updateState?.status === 'error' && updateState.message && (
                  <span className="font-body text-label-sm text-error">{updateState.message}</span>
                )}
                {updateState?.status === 'downloaded' && (
                  <span className="font-body font-semibold text-label-sm text-primary">
                    Restarting to install...
                  </span>
                )}
              </div>

              {updateState?.status === 'downloaded' ? (
                <ActionButton
                  variant="primary"
                  size="md"
                  icon={<MaterialIcon name="restart_alt" className="text-[16px]" />}
                  onClick={() => void onInstallUpdate()}
                >
                  Restart Now
                </ActionButton>
              ) : updateState?.status === 'downloading' ? (
                <ActionButton variant="glass" size="md" disabled>
                  Downloading {Math.max(0, Math.min(100, Math.round(updateState.percent ?? 0)))}%
                </ActionButton>
              ) : updateState?.status === 'update-available' ? (
                <ActionButton
                  variant="primary"
                  size="md"
                  icon={<MaterialIcon name="system_update" className="text-[16px]" />}
                  onClick={() => void onStartUpdate()}
                >
                  Update
                </ActionButton>
              ) : (
                <ActionButton
                  variant="glass"
                  size="md"
                  disabled={checkingUpdates}
                  onClick={() => void handleCheckForUpdates()}
                >
                  {checkingUpdates
                    ? 'Checking for updates...'
                    : checkedUpdates
                      ? 'Up to date'
                      : 'Check for Updates'}
                </ActionButton>
              )}
            </div>

            {(updateState?.status === 'downloading' || updateState?.status === 'downloaded') && (
              <div className="flex flex-col gap-1.5">
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={
                    updateState.status === 'downloaded'
                      ? 100
                      : Math.max(0, Math.min(100, Math.round(updateState.percent ?? 0)))
                  }
                  className="h-2 w-full rounded-full bg-surface-variant/70 overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-150 ease-out"
                    style={{
                      width: `${
                        updateState.status === 'downloaded'
                          ? 100
                          : Math.max(0, Math.min(100, Math.round(updateState.percent ?? 0)))
                      }%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant tabular-nums">
                  <span>
                    {updateState.status === 'downloaded'
                      ? 'Restarting to install...'
                      : formatDesktopProgressLabel(updateState)}
                  </span>
                  <span className="font-semibold text-on-surface">
                    {updateState.status === 'downloaded'
                      ? '100%'
                      : `${Math.max(0, Math.min(100, Math.round(updateState.percent ?? 0)))}%`}
                  </span>
                </div>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </main>
  );
}
