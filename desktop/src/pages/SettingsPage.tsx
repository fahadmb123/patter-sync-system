// [pages] Structured desktop Settings & Android Pairing dashboard

import { useCallback, useState } from 'react';
import {
  ActionButton,
  GlassCard,
  IconButton,
  MaterialIcon,
  SegmentedControl,
  StatusBadge,
  ToggleSwitch,
  type SegmentOption,
} from '../components/ui';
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

type CopyModeOption = 'karthika' | 'unicode';

const DEFAULT_OUTPUT_OPTIONS: readonly SegmentOption<CopyModeOption>[] = [
  { id: 'karthika', label: 'ML-TT Karthika (Word 2007)' },
  { id: 'unicode', label: 'Malayalam Unicode' },
];

/**
 * Rearranged desktop settings & phone pairing page using balanced Fluent Bloom glass panels.
 */
export function SettingsPage({
  pairingPin,
  onPinRegenerated,
  onLogOut,
}: SettingsPageProps) {
  const [apiKey, setApiKey] = useState(() => getApiKey());
  const [showKey, setShowKey] = useState(false);
  const [legacyMode, setLegacyMode] = useState(() => getLegacyCopyMode());
  const [autoCopy, setAutoCopyState] = useState(() => getAutoCopy());

  const { value: savedKey, trigger: triggerSavedKey } = useTransientState<boolean>(1500);
  const { value: checkedUpdates, trigger: triggerUpdates } = useTransientState<boolean>(1800);

  const formattedPin = `${pairingPin.slice(0, 3)} ${pairingPin.slice(3)}`;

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
    const nextPin = regeneratePairingPin();
    onPinRegenerated(nextPin);
  }, [onPinRegenerated]);

  return (
    <main className="relative z-10 flex-1 min-w-0 flex flex-col py-1.5 sm:py-gutter-sm px-1 sm:px-gutter-md 2xl:px-gutter-lg">
      <div className="w-full max-w-4xl xl:max-w-5xl 2xl:max-w-[1260px] 3xl:max-w-[1440px] mx-auto flex flex-col gap-5 2xl:gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="font-headline font-bold text-2xl xl:text-headline-lg 2xl:text-[36px] 2xl:leading-[42px] text-on-surface tracking-tight">
            Settings &amp; Pairing
          </h1>
          <p className="font-body text-sm sm:text-body-md 2xl:text-base text-on-surface-variant">
            Manage Android device pairing, transcription keys, and clipboard formatting
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md 2xl:gap-6">
          {/* Android Pairing & Device Link Card */}
          <GlassCard
            as="article"
            variant="tier-2"
            className="lg:col-span-2 rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <h2 className="font-headline text-title-md text-on-surface">
                  Android Device Pairing
                </h2>
                <StatusBadge label="Phone Linked" tone="emerald" />
              </div>
              <p className="font-body text-body-md text-on-surface-variant">
                Enter this 6-digit PIN or scan the QR inside the PatterSync Android app to stream audio.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="font-body text-label-sm text-on-surface">
                  Account: <strong>fahad@pattersync.app</strong>
                </span>
                <ActionButton variant="glass" size="xs" onClick={onLogOut}>
                  Log Out
                </ActionButton>
              </div>
            </div>

            <GlassCard
              variant="tier-3"
              className="w-full md:w-auto rounded-lg p-gutter-md flex items-center justify-between gap-4 shrink-0"
            >
              <div className="w-12 h-12 rounded-md bg-primary-container text-primary inline-flex items-center justify-center shrink-0">
                <MaterialIcon name="qr_code_2" className="text-[30px]" />
              </div>
              <div className="flex flex-col">
                <span className="font-body text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Pairing PIN
                </span>
                <span className="font-mono font-bold text-headline-md text-on-surface tracking-widest tabular-nums">
                  {formattedPin}
                </span>
              </div>
              <IconButton
                icon="refresh"
                size="sm"
                ariaLabel="Regenerate pairing PIN"
                title="Generate new 6-digit PIN"
                onClick={handleRegeneratePin}
              />
            </GlassCard>
          </GlassCard>

          {/* Speech-to-Text API Key Card */}
          <GlassCard
            as="article"
            variant="tier-2"
            className="rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-title-md text-on-surface">
                Speech Engine Key (BYOK)
              </h2>
              <span className="inline-flex items-center gap-1 text-on-surface-variant">
                <MaterialIcon name="lock" className="text-[14px]" />
                <span className="font-body text-label-sm">Stored locally</span>
              </span>
            </div>

            <p className="font-body text-body-md text-on-surface-variant">
              Your key stays encrypted locally on Windows and never touches shared servers.
            </p>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 flex items-center">
                <label className="sr-only" htmlFor="byok-api-key">
                  Speech-to-Text API Key
                </label>
                <input
                  id="byok-api-key"
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 rounded-full glass-tier-3 font-mono text-mono-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  className="absolute right-2 inline-flex items-center justify-center w-7 h-7 rounded-full text-on-surface-variant hover:text-primary"
                >
                  <MaterialIcon
                    name={showKey ? 'visibility_off' : 'visibility'}
                    className="text-[16px]"
                  />
                </button>
              </div>
              <ActionButton variant="primary" size="md" onClick={handleSaveKey}>
                {savedKey ? 'Saved!' : 'Save'}
              </ActionButton>
            </div>
          </GlassCard>

          {/* Clipboard & Encoding Preferences */}
          <GlassCard
            as="article"
            variant="tier-2"
            className="rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-title-md text-on-surface">
                Output &amp; Clipboard
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Choose the default format copied by Quick Copy
              </p>
            </div>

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
                description="Automatically copy finalized text to Windows clipboard"
              />
            </div>
          </GlassCard>

          {/* Local Storage Privacy & Application Version */}
          <GlassCard
            as="article"
            variant="tier-2"
            className="lg:col-span-2 rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-wrap items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="font-headline text-title-md text-on-surface">
                PatterSync Desktop
              </h2>
              <span className="font-mono text-mono-sm px-3 py-1 rounded-full glass-tier-3 text-on-surface-variant tabular-nums">
                v1.0.0
              </span>
              <span className="font-body text-label-sm text-on-surface-variant">
                Zero cloud storage &bull; Local Windows SQLite/JSON ready
              </span>
            </div>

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
