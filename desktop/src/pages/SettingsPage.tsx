import { useState } from 'react';
import {
  getApiKey,
  getLegacyCopyMode,
  saveApiKey,
  setLegacyCopyMode,
} from '../lib/bridge';

interface SettingsPageProps {
  onLogOut: () => void;
}

export function SettingsPage({ onLogOut }: SettingsPageProps) {
  const [apiKey, setApiKey] = useState(() => getApiKey());
  const [savedKey, setSavedKey] = useState(false);
  const [legacyMode, setLegacyMode] = useState(() => getLegacyCopyMode());
  const [checkedUpdates, setCheckedUpdates] = useState(false);

  function handleSaveKey() {
    saveApiKey(apiKey);
    setSavedKey(true);
    setTimeout(() => setSavedKey(false), 1500);
  }

  function handleToggleLegacy() {
    const next = !legacyMode;
    setLegacyMode(next);
    setLegacyCopyMode(next);
  }

  function handleCheckUpdates() {
    setCheckedUpdates(true);
    setTimeout(() => setCheckedUpdates(false), 1800);
  }

  return (
    <main className="relative z-10 flex-1 flex flex-col items-center justify-center py-gutter-md px-gutter-lg">
      <div className="w-full max-w-[680px] flex flex-col gap-gutter-md">
        <article className="w-full rounded-xl glass-tier-2 p-gutter-xl flex items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-title-md text-on-surface">
              Device &amp; Account
            </h2>
            <p className="font-body text-body-md text-on-surface">
              fahad@pattersync.app
            </p>
            <div className="inline-flex items-center gap-gutter-sm pt-gutter-xs">
              <span
                className="w-2.5 h-2.5 rounded-full bg-emerald emerald-glow"
                aria-hidden="true"
              />
              <span className="font-body text-label-sm text-on-emerald-container">
                Android Phone &bull; Linked
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogOut}
            className="px-gutter-lg py-2.5 rounded-full glass-tier-3 text-on-surface transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="font-body text-label-lg">Log Out</span>
          </button>
        </article>

        <article className="w-full rounded-xl glass-tier-2 p-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-title-md text-on-surface">
              API Key (BYOK)
            </h2>
            <span className="inline-flex items-center gap-1 text-on-surface-variant">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                lock
              </span>
              <span className="font-body text-label-sm">Stored locally</span>
            </span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <label className="flex-1">
              <span className="sr-only">Speech-to-Text API Key</span>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full px-gutter-lg py-2.5 rounded-full glass-tier-3 font-mono text-mono-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change"
              />
            </label>
            <button
              type="button"
              onClick={handleSaveKey}
              className="px-gutter-lg py-2.5 rounded-full btn-sapphire bg-primary text-on-primary transition-colors duration-state-change whitespace-nowrap"
            >
              <span className="font-body text-label-lg">
                {savedKey ? 'Saved' : 'Save'}
              </span>
            </button>
          </div>
        </article>

        <article className="w-full rounded-xl glass-tier-2 p-gutter-xl flex items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-title-md text-on-surface">
              Legacy Copy Mode
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Default: ML-TT Karthika
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={legacyMode}
            aria-label="Default: ML-TT Karthika"
            onClick={handleToggleLegacy}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
              legacyMode ? 'bg-primary' : 'bg-outline'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-surface shadow-sm transition-transform duration-state-change ${
                legacyMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </article>

        <article className="w-full rounded-xl glass-tier-2 p-gutter-xl flex items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <h2 className="font-headline text-title-md text-on-surface">Updates</h2>
            <span className="font-mono text-mono-sm px-3 py-1 rounded-full glass-tier-3 text-on-surface-variant tabular-nums">
              v1.0.0
            </span>
          </div>
          <button
            type="button"
            onClick={handleCheckUpdates}
            className="px-gutter-lg py-2.5 rounded-full glass-tier-3 text-on-surface transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="font-body text-label-lg">
              {checkedUpdates ? 'Up to date' : 'Check for Updates'}
            </span>
          </button>
        </article>
      </div>
    </main>
  );
}
