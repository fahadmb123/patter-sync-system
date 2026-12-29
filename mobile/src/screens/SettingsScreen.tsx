import { Capacitor } from '@capacitor/core';
import { useCallback, useEffect, useState } from 'react';
import {
  ActionButton,
  GlassCard,
  MaterialIcon,
  ScreenHeader,
  SegmentedControl,
  StatusDot,
  ToggleSwitch,
} from '../components/ui';
import { SYNC_MODE_OPTIONS } from '../data/navigation';
import { useCopyFeedback, useTransientState } from '../hooks';
import {
  formatByteSize,
  getApiKey,
  getStorageEstimate,
  requestPersistentStorage,
  saveApiKey,
  type StorageEstimateInfo,
} from '../lib/bridge';
import type { SyncMode } from '../lib/mockData';
import { resolveSocketServerUrl } from '../services/socketClient';

interface SettingsScreenProps {
  pairedSessionId: string;
  isSocketConnected: boolean;
  isSessionJoined: boolean;
  isLaptopConnected: boolean;
  speechAvailable: boolean | null;
  hasDraft: boolean;
  historyCount: number;
  syncMode: SyncMode;
  autoSend: boolean;
  userName?: string;
  userEmail?: string;
  onSyncModeChange: (mode: SyncMode) => void;
  onAutoSendChange: (enabled: boolean) => void;
  onOpenPair: () => void;
  onOpenHistory: () => void;
  onClearDraft: () => void;
  onUnpair: () => Promise<void>;
  onLogOut: () => void;
}

const EMPTY_STORAGE_INFO: StorageEstimateInfo = {
  usageBytes: 0,
  quotaBytes: 0,
  persisted: false,
  supported: false,
};

const SETTINGS_OUTPUT_OPTIONS = SYNC_MODE_OPTIONS.map((item) => ({
  id: item.id,
  label: item.badgeLabel,
}));

export function SettingsScreen({
  pairedSessionId,
  isSocketConnected,
  isSessionJoined,
  isLaptopConnected,
  speechAvailable,
  hasDraft,
  historyCount,
  syncMode,
  autoSend,
  userName,
  userEmail,
  onSyncModeChange,
  onAutoSendChange,
  onOpenPair,
  onOpenHistory,
  onClearDraft,
  onUnpair,
  onLogOut,
}: SettingsScreenProps) {
  const [apiKey, setApiKey] = useState(() => getApiKey());
  const [revealKey, setRevealKey] = useState(false);
  const [unpairing, setUnpairing] = useState(false);
  const [storageInfo, setStorageInfo] = useState<StorageEstimateInfo>(EMPTY_STORAGE_INFO);
  const { copiedKey, copy } = useCopyFeedback<'code' | 'server'>(1400);
  const { value: savedKey, trigger: triggerSavedKey } = useTransientState<boolean>(1500);
  const { value: checkedUpdates, trigger: triggerUpdates } = useTransientState<boolean>(1800);
  const { value: clearedDraft, trigger: triggerClearedDraft } = useTransientState<boolean>(1500);

  const serverUrl = resolveSocketServerUrl() || 'Default origin';
  const isNative = Capacitor.isNativePlatform();
  const hasPairing = Boolean(pairedSessionId);
  const isHealthy = hasPairing && isSocketConnected && isSessionJoined;

  const pairingLabel = !hasPairing
    ? 'Not Paired'
    : !isSocketConnected
      ? 'Disconnected'
      : isLaptopConnected
        ? 'Connected to Laptop'
        : isSessionJoined
          ? 'Waiting for Laptop...'
          : 'Reconnecting...';

  const refreshStorage = useCallback(async () => {
    await requestPersistentStorage();
    const estimate = await getStorageEstimate();
    setStorageInfo(estimate);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      await requestPersistentStorage();
      const estimate = await getStorageEstimate();
      if (active) {
        setStorageInfo(estimate);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveKey = useCallback(() => {
    saveApiKey(apiKey);
    triggerSavedKey(true);
  }, [apiKey, triggerSavedKey]);

  const handleCopyCode = useCallback(() => {
    if (!pairedSessionId) return;
    void copy(pairedSessionId, 'code');
  }, [copy, pairedSessionId]);

  const handleCopyServer = useCallback(() => {
    if (!serverUrl) return;
    void copy(serverUrl, 'server');
  }, [copy, serverUrl]);

  const handleUnpair = useCallback(async () => {
    if (!hasPairing || unpairing) return;
    setUnpairing(true);
    try {
      await onUnpair();
    } finally {
      setUnpairing(false);
    }
  }, [hasPairing, onUnpair, unpairing]);

  const handleClearLiveDraft = useCallback(() => {
    onClearDraft();
    triggerClearedDraft(true);
    void refreshStorage();
  }, [onClearDraft, refreshStorage, triggerClearedDraft]);

  return (
    <div className="relative z-10 flex-1 flex flex-col gap-3.5 pb-2">
      <ScreenHeader
        title="Settings"
        subtitle="Manage pairing, output preferences, local storage, and session"
      />

      <GlassCard as="section" variant="tier-2" className="rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline font-extrabold text-title-md text-on-surface">
            Device Pairing
          </h2>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-tier-3">
            <StatusDot connected={isHealthy} />
            <span className="font-body font-bold text-[11px] text-on-surface whitespace-nowrap">
              {pairingLabel}
            </span>
          </span>
        </div>

        <div className="rounded-xl glass-tier-3 px-3.5 py-2.5 flex items-center justify-between gap-3">
          <div className="flex flex-col min-w-0">
            <span className="font-body font-semibold text-[11px] text-on-surface-variant">
              Active Laptop Code
            </span>
            <span className="font-mono font-bold text-lg tracking-[0.22em] text-on-surface">
              {pairedSessionId || '------'}
            </span>
          </div>

          <ActionButton
            variant="glass"
            size="xs"
            disabled={!hasPairing}
            icon={<MaterialIcon name={copiedKey === 'code' ? 'check' : 'content_copy'} className="text-[14px]" />}
            onClick={handleCopyCode}
          >
            {copiedKey === 'code' ? 'Copied' : 'Copy'}
          </ActionButton>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <ActionButton
            variant="primary"
            size="sm"
            className="flex-1"
            icon={<MaterialIcon name="qr_code_2" className="text-[16px]" />}
            onClick={onOpenPair}
          >
            {hasPairing ? 'Change / Re-pair' : 'Pair with Laptop'}
          </ActionButton>

          {hasPairing && (
            <ActionButton
              variant="danger-hover"
              size="sm"
              disabled={unpairing}
              onClick={() => void handleUnpair()}
            >
              {unpairing ? 'Unpairing...' : 'Unpair'}
            </ActionButton>
          )}
        </div>
      </GlassCard>

      <GlassCard as="section" variant="tier-2" className="rounded-2xl p-4 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline font-extrabold text-title-md text-on-surface">
            Output & Voice Relay
          </h2>
          <span
            className={`px-2.5 py-0.5 rounded-full font-body font-bold text-[11px] ${
              speechAvailable === true
                ? 'bg-emerald-container text-on-emerald-container'
                : speechAvailable === false
                  ? 'bg-error-container text-on-error-container'
                  : 'glass-tier-3 text-on-surface-variant'
            }`}
          >
            {speechAvailable === true
              ? 'ml-IN Ready'
              : speechAvailable === false
                ? 'Mic Unavailable'
                : 'Malayalam ml-IN'}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-body font-bold text-label-sm text-on-surface-variant">
            Default Output Format
          </span>
          <SegmentedControl
            options={SETTINGS_OUTPUT_OPTIONS}
            value={syncMode}
            onChange={onSyncModeChange}
            ariaLabel="Default output format"
          />
        </div>

        <div className="pt-2.5 border-t border-surface/75">
          <ToggleSwitch
            checked={autoSend}
            onChange={onAutoSendChange}
            label="Auto-send transcripts"
            description="Relay speech automatically when paused or stopped"
          />
        </div>
      </GlassCard>

      <GlassCard as="section" variant="tier-2" className="rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline font-extrabold text-title-md text-on-surface">
            Storage Location
          </h2>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-body font-bold text-[11px] ${
              storageInfo.persisted
                ? 'bg-emerald-container text-on-emerald-container'
                : 'glass-tier-3 text-on-surface-variant'
            }`}
          >
            <MaterialIcon name="hard_drive" className="text-[13px]" />
            <span>{storageInfo.persisted ? 'Persistent' : 'On-Device'}</span>
          </span>
        </div>

        <div className="rounded-xl glass-tier-3 px-3.5 py-2.5 flex items-center justify-between gap-2">
          <span className="font-mono text-mono-sm text-on-surface truncate">
            {isNative ? 'Android App Storage (IndexedDB)' : 'Browser IndexedDB (Local)'}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-surface/80 font-mono text-[11px] font-semibold text-on-surface-variant shrink-0 tabular-nums">
            {historyCount} saved
          </span>
        </div>

        <p className="font-body text-label-sm text-on-surface-variant tabular-nums">
          {storageInfo.supported
            ? `IndexedDB: ${formatByteSize(storageInfo.usageBytes)} used of ${formatByteSize(storageInfo.quotaBytes)}`
            : 'Local IndexedDB active on this device'}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <ActionButton
            variant="glass"
            size="sm"
            className="flex-1"
            icon={<MaterialIcon name="history" className="text-[16px]" />}
            onClick={onOpenHistory}
          >
            View History
          </ActionButton>
          <ActionButton
            variant="danger-hover"
            size="sm"
            disabled={!hasDraft}
            icon={<MaterialIcon name={clearedDraft ? 'check' : 'backspace'} className="text-[16px]" />}
            onClick={handleClearLiveDraft}
          >
            {clearedDraft ? 'Draft Cleared' : 'Clear Draft'}
          </ActionButton>
        </div>
      </GlassCard>

      <GlassCard as="section" variant="tier-2" className="rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline font-extrabold text-title-md text-on-surface">
            Speech Engine Key (BYOK)
          </h2>
          <span className="inline-flex items-center gap-1 text-on-surface-variant">
            <MaterialIcon name="lock" className="text-[14px]" />
            <span className="font-body text-label-sm">Local</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <input
              type={revealKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Optional local key (built-in ml-IN free)"
              aria-label="Speech engine API key"
              className="w-full min-h-[40px] pl-3.5 pr-10 py-2 rounded-full glass-tier-3 font-mono text-mono-sm text-on-surface placeholder:font-body placeholder:text-label-sm placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setRevealKey((prev) => !prev)}
              aria-label={revealKey ? 'Hide API key' : 'Show API key'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:text-primary"
            >
              <MaterialIcon
                name={revealKey ? 'visibility_off' : 'visibility'}
                className="text-[16px]"
              />
            </button>
          </div>

          <ActionButton variant="primary" size="md" onClick={handleSaveKey}>
            {savedKey ? 'Saved!' : 'Save'}
          </ActionButton>
        </div>
      </GlassCard>

      <GlassCard as="section" variant="tier-2" className="rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline font-extrabold text-title-md text-on-surface">
            Account & Session
          </h2>
          <span className="inline-flex items-center gap-1 text-on-emerald-container bg-emerald-container px-2.5 py-0.5 rounded-full font-body font-bold text-[11px]">
            Active Session
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full glass-tier-3 text-primary inline-flex items-center justify-center shrink-0">
              <span className="font-body font-bold text-label-sm">
                {(userName?.trim()[0] || userEmail?.trim()[0] || 'P').toUpperCase()}
              </span>
            </div>
            <div className="flex flex-col min-w-0 leading-tight">
              <span className="font-body font-bold text-label-lg text-on-surface truncate">
                {userName || 'Synced Account'}
              </span>
              <span className="font-body text-label-sm text-on-surface-variant truncate">
                {userEmail || 'Active Session'}
              </span>
            </div>
          </div>

          <ActionButton
            variant="danger-hover"
            size="sm"
            icon={<MaterialIcon name="logout" className="text-[15px]" />}
            onClick={onLogOut}
          >
            Sign Out
          </ActionButton>
        </div>
      </GlassCard>

      <GlassCard as="section" variant="tier-2" className="rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="font-headline font-extrabold text-title-md text-on-surface truncate">
              PatterSync Mobile
            </h2>
            <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full glass-tier-3 text-on-surface-variant tabular-nums">
              v1.0.0
            </span>
          </div>

          <span className="px-2.5 py-0.5 rounded-full glass-tier-3 font-body font-bold text-[11px] text-on-surface-variant">
            {isNative ? 'Android' : 'Web'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopyServer}
          className="rounded-xl glass-tier-3 px-3.5 py-2 flex items-center justify-between gap-2 text-left"
        >
          <div className="min-w-0 flex flex-col">
            <span className="font-body font-semibold text-[11px] text-on-surface-variant">
              Relay Endpoint ({isSocketConnected ? 'Connected' : 'Connecting'})
            </span>
            <span className="font-mono text-[11px] text-on-surface truncate">{serverUrl}</span>
          </div>
          <MaterialIcon
            name={copiedKey === 'server' ? 'check' : 'content_copy'}
            className="text-[15px] text-on-surface-variant shrink-0"
          />
        </button>

        <ActionButton
          variant="glass"
          size="md"
          className="w-full"
          onClick={() => triggerUpdates(true)}
        >
          {checkedUpdates ? 'Up to date' : 'Check for Updates'}
        </ActionButton>
      </GlassCard>
    </div>
  );
}

export default SettingsScreen;
