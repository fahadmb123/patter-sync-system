// [pages] Structured desktop Settings & Pairing dashboard composed from reusable UI & pairing cards

import { useCallback, useState } from 'react';
import { PairingPinCard } from '../components/settings';
import {
  ActionButton,
  GlassCard,
  MaterialIcon,
  PageHeader,
  PaneHeader,
  SegmentedControl,
  StatusBadge,
  TextInput,
  ToggleSwitch,
} from '../components/ui';
import {
  DEFAULT_OUTPUT_OPTIONS,
  type CopyModeOption,
} from '../data/desktopConfig';
import { useTransientState } from '../hooks';
import {
  getApiKey,
  getAutoCopy,
  getLegacyCopyMode,
  regeneratePairingPin,
  saveApiKey,
  setAutoCopy as persistAutoCopy,
  setLegacyCopyMode,
} from '../lib/bridge';

interface SettingsPageProps {
  pairingPin: string;
  userEmail?: string;
  onPinRegenerated: (nextPin: string) => void;
  onLogOut: () => void;
}

/**
 * Compact header-clean settings & Android pairing panel across laptop and wide displays.
 */
export function SettingsPage({
  pairingPin,
  userEmail,
  onPinRegenerated,
  onLogOut,
}: SettingsPageProps) {
  const [apiKey, setApiKey] = useState(() => getApiKey());
  const [legacyMode, setLegacyMode] = useState(() => getLegacyCopyMode());
  const [autoCopy, setAutoCopyState] = useState(() => getAutoCopy());

  const { value: savedKey, trigger: triggerSavedKey } = useTransientState<boolean>(1500);
  const { value: checkedUpdates, trigger: triggerUpdates } = useTransientState<boolean>(1800);

  const handleSaveKey = useCallback(() => {
    saveApiKey(apiKey);
    triggerSavedKey(true);
  }, [apiKey, triggerSavedKey]);

  const handleOutputModeChange = useCallback((next: CopyModeOption) => {
    const isKarthika = next === 'karthika';
    setLegacyMode(isKarthika);
    setLegacyCopyMode(isKarthika);
  }, []);

  const handleAutoCopyToggle = useCallback((enabled: boolean) => {
    setAutoCopyState(enabled);
    persistAutoCopy(enabled);
  }, []);

  const handleRegeneratePin = useCallback(() => {
    onPinRegenerated(regeneratePairingPin());
  }, [onPinRegenerated]);

  return (
    <main className="relative z-10 flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden desktop-scroll flex flex-col py-1 sm:py-gutter-sm pb-4 sm:pb-gutter-lg px-0.5 sm:px-2">
      <div className="w-full max-w-6xl 2xl:max-w-[1440px] flex flex-col gap-4 xl:gap-5">
        <PageHeader title="Settings & Pairing" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
          <GlassCard
            as="article"
            variant="tier-2"
            className="lg:col-span-2 rounded-xl p-5 xl:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          >
            <div className="flex flex-col gap-2">
              <PaneHeader
                title="Android Device Pairing"
                badge={<StatusBadge label="Phone Linked" tone="emerald" />}
              />
              <span className="font-body text-label-sm text-on-surface-variant">
                Use this 6-digit PIN in PatterSync Mobile to start relaying live audio.
              </span>
            </div>

            <PairingPinCard pairingPin={pairingPin} onRegenerate={handleRegeneratePin} />
          </GlassCard>

          <GlassCard
            as="article"
            variant="tier-2"
            className="rounded-xl p-5 xl:p-6 flex flex-col justify-between gap-4"
          >
            <PaneHeader
              title="Speech Engine Key (BYOK)"
              badge={
                <span className="inline-flex items-center gap-1 text-on-surface-variant">
                  <MaterialIcon name="lock" className="text-[14px]" />
                  <span className="font-body text-label-sm">Local</span>
                </span>
              }
            />

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <div className="flex-1 min-w-[180px]">
                <TextInput
                  label="Speech-to-Text API Key"
                  hideLabel
                  type="password"
                  mono
                  value={apiKey}
                  onChange={setApiKey}
                />
              </div>
              <ActionButton variant="primary" size="md" onClick={handleSaveKey}>
                {savedKey ? 'Saved!' : 'Save'}
              </ActionButton>
            </div>
          </GlassCard>

          <GlassCard
            as="article"
            variant="tier-2"
            className="rounded-xl p-5 xl:p-6 flex flex-col justify-between gap-4"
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
            className="lg:col-span-2 rounded-xl p-5 xl:p-6 flex flex-wrap items-center justify-between gap-4"
          >
            <PaneHeader
              title="PatterSync Desktop"
              badge={
                <span className="font-mono text-mono-sm px-3 py-1 rounded-full glass-tier-3 text-on-surface-variant tabular-nums">
                  v1.0.0
                </span>
              }
            />

            <ActionButton
              variant="glass"
              size="md"
              onClick={() => triggerUpdates(true)}
            >
              {checkedUpdates ? 'Up to date' : 'Check for Updates'}
            </ActionButton>
          </GlassCard>
        </div>
      </div>
    </main>
  );
}
