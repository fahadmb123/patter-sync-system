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
  onPinRegenerated: (nextPin: string) => void;
  onLogOut: () => void;
}

/**
 * Compact header-clean settings & Android pairing panel across laptop and wide displays.
 */
export function SettingsPage({
  pairingPin,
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
    <main className="relative z-10 flex-1 min-w-0 flex flex-col py-1.5 sm:py-gutter-sm px-1 sm:px-gutter-md 2xl:px-gutter-lg">
      <div className="w-full max-w-4xl xl:max-w-5xl 2xl:max-w-[1260px] 3xl:max-w-[1440px] mx-auto flex flex-col gap-5 2xl:gap-6">
        <PageHeader title="Settings & Pairing" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md 2xl:gap-6">
          <GlassCard
            as="article"
            variant="tier-2"
            className="lg:col-span-2 rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg"
          >
            <div className="flex flex-col gap-3">
              <PaneHeader
                title="Android Device Pairing"
                badge={<StatusBadge label="Phone Linked" tone="emerald" />}
              />

              <div className="flex flex-wrap items-center gap-3">
                <span className="font-body text-label-sm text-on-surface">
                  Account: <strong>fahad@pattersync.app</strong>
                </span>
                <ActionButton variant="glass" size="xs" onClick={onLogOut}>
                  Log Out
                </ActionButton>
              </div>
            </div>

            <PairingPinCard pairingPin={pairingPin} onRegenerate={handleRegeneratePin} />
          </GlassCard>

          <GlassCard
            as="article"
            variant="tier-2"
            className="rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-md"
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

            <div className="flex items-center gap-2">
              <TextInput
                label="Speech-to-Text API Key"
                hideLabel
                type="password"
                mono
                value={apiKey}
                onChange={setApiKey}
              />
              <ActionButton variant="primary" size="md" onClick={handleSaveKey}>
                {savedKey ? 'Saved!' : 'Save'}
              </ActionButton>
            </div>
          </GlassCard>

          <GlassCard
            as="article"
            variant="tier-2"
            className="rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-md"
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
            className="lg:col-span-2 rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-wrap items-center justify-between gap-gutter-md"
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
