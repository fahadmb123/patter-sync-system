// [pages] Professional split/focus live Malayalam transcription & ML-TT Karthika workbench

import { useCallback, useEffect, useState } from 'react';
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
import { useCopyFeedback, useTransientState } from '../hooks';
import {
  getAutoCopy,
  getLegacyCopyMode,
  setAutoCopy as persistAutoCopy,
} from '../lib/bridge';
import { MOCK_LIVE_PHRASES, type TranscriptEntry } from '../lib/mockData';

type WorkspaceViewMode = 'split' | 'unicode' | 'karthika';

interface LiveWorkspaceProps {
  activeEntry: TranscriptEntry;
  onSelectEntry: (entry: TranscriptEntry) => void;
  onSaveToHistory: (entry: TranscriptEntry) => void;
}

const VIEW_MODE_OPTIONS: readonly SegmentOption<WorkspaceViewMode>[] = [
  { id: 'split', label: 'Split View' },
  { id: 'unicode', label: 'Unicode' },
  { id: 'karthika', label: 'ML-TT' },
];

/**
 * Rearranged live desktop relay workbench supporting dual-pane Unicode + ML-TT Karthika workflows.
 */
export function LiveWorkspace({
  activeEntry,
  onSelectEntry,
  onSaveToHistory,
}: LiveWorkspaceProps) {
  const [viewMode, setViewMode] = useState<WorkspaceViewMode>('split');
  const [listening, setListening] = useState(true);
  const [autoCopy, setAutoCopyState] = useState(() => getAutoCopy());
  const [sampleIndex, setSampleIndex] = useState(0);
  const [cleared, setCleared] = useState(false);

  const { copiedKey, copy } = useCopyFeedback<'unicode' | 'karthika'>(1600);
  const { value: savedBadge, trigger: triggerSaved } = useTransientState<boolean>(1500);

  const displayUnicode = cleared ? '' : activeEntry.unicode;
  const displayKarthika = cleared ? '' : activeEntry.karthika;
  const words = displayUnicode.trim() ? displayUnicode.trim().split(/\s+/).length : 0;
  const chars = displayUnicode.length;

  useEffect(() => {
    if (!listening) return;
    const timer = window.setInterval(() => {
      setSampleIndex((prev) => {
        const nextIdx = (prev + 1) % MOCK_LIVE_PHRASES.length;
        const nextEntry = MOCK_LIVE_PHRASES[nextIdx];
        onSelectEntry(nextEntry);
        setCleared(false);
        return nextIdx;
      });
    }, 6500);
    return () => window.clearInterval(timer);
  }, [listening, onSelectEntry]);

  const handleToggleAutoCopy = useCallback((enabled: boolean) => {
    setAutoCopyState(enabled);
    persistAutoCopy(enabled);
  }, []);

  const handleCopyUnicode = useCallback(() => {
    void copy(displayUnicode, 'unicode');
  }, [copy, displayUnicode]);

  const handleCopyKarthika = useCallback(() => {
    void copy(displayKarthika, 'karthika');
  }, [copy, displayKarthika]);

  const handlePrimaryCopy = useCallback(() => {
    const preferLegacy = getLegacyCopyMode();
    if (preferLegacy && viewMode !== 'unicode') {
      handleCopyKarthika();
    } else {
      handleCopyUnicode();
    }
  }, [handleCopyKarthika, handleCopyUnicode, viewMode]);

  const handleCycleSample = useCallback(() => {
    const nextIdx = (sampleIndex + 1) % MOCK_LIVE_PHRASES.length;
    setSampleIndex(nextIdx);
    onSelectEntry(MOCK_LIVE_PHRASES[nextIdx]);
    setCleared(false);
  }, [onSelectEntry, sampleIndex]);

  const handleSave = useCallback(() => {
    if (!displayUnicode.trim()) return;
    onSaveToHistory({
      id: `live-${Date.now()}`,
      unicode: displayUnicode,
      karthika: displayKarthika,
      timestamp: 'Just now',
    });
    triggerSaved(true);
  }, [displayKarthika, displayUnicode, onSaveToHistory, triggerSaved]);

  const showUnicode = viewMode === 'split' || viewMode === 'unicode';
  const showKarthika = viewMode === 'split' || viewMode === 'karthika';

  return (
    <main className="relative z-10 flex-1 min-w-0 flex flex-col py-1.5 sm:py-gutter-sm px-1 sm:px-gutter-md 2xl:px-gutter-lg">
      <div className="w-full max-w-[1160px] 2xl:max-w-[1380px] 3xl:max-w-[1560px] mx-auto flex-1 flex flex-col justify-between gap-3.5 xl:gap-gutter-md 2xl:gap-6">
        {/* Workspace Header Toolbar */}
        <header className="flex flex-wrap items-center justify-between gap-3 sm:gap-gutter-md">
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline font-bold text-2xl xl:text-headline-lg 2xl:text-[36px] 2xl:leading-[42px] text-on-surface tracking-tight">
              Live Relay
            </h1>
            <p className="font-body text-xs sm:text-body-md 2xl:text-base text-on-surface-variant">
              Real-time Android speech buffer converted for Unicode and Word 2007
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <SegmentedControl
              options={VIEW_MODE_OPTIONS}
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Workspace layout mode"
            />

            <button
              type="button"
              onClick={() => setListening((prev) => !prev)}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
            >
              <StatusBadge
                label={listening ? 'Listening' : 'Paused'}
                tone={listening ? 'emerald' : 'muted'}
                pulse={listening}
              />
            </button>
          </div>
        </header>

        {/* Main Transcription Stage */}
        <div
          className={`flex-1 min-h-0 grid gap-3.5 sm:gap-gutter-md 2xl:gap-6 ${
            viewMode === 'split' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
          }`}
        >
          {showUnicode && (
            <GlassCard
              as="section"
              variant="tier-2"
              aria-label="Malayalam Unicode output"
              className={`${
                viewMode === 'split' ? 'lg:col-span-7' : ''
              } rounded-xl p-5 lg:p-6 xl:p-8 2xl:p-10 flex flex-col justify-between gap-4 xl:gap-gutter-lg min-h-[240px] lg:min-h-[300px] xl:min-h-[360px] 2xl:min-h-[440px] 3xl:min-h-[500px]`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface/75 pb-3">
                <div className="inline-flex items-center gap-2">
                  <span className="font-headline text-title-md 2xl:text-lg text-on-surface">
                    Malayalam Unicode
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full glass-tier-3 font-mono text-[11px] font-medium text-on-surface-variant">
                    UTF-8
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <IconButton
                    icon="skip_next"
                    size="xs"
                    ariaLabel="Simulate next phrase"
                    title="Next sample phrase"
                    onClick={handleCycleSample}
                  />
                  <IconButton
                    icon={cleared ? 'refresh' : 'backspace'}
                    size="xs"
                    ariaLabel={cleared ? 'Restore phrase' : 'Clear buffer'}
                    title={cleared ? 'Restore' : 'Clear'}
                    onClick={() => setCleared((prev) => !prev)}
                  />
                </div>
              </div>

              <div className="flex-1 flex items-center py-2 sm:py-gutter-md">
                {displayUnicode ? (
                  <p className="font-malayalam font-semibold text-[24px] sm:text-[28px] xl:text-[32px] 2xl:text-[38px] 3xl:text-[42px] leading-[1.8] py-1 text-on-surface text-pretty">
                    {displayUnicode}
                  </p>
                ) : (
                  <p className="font-body text-body-lg 2xl:text-xl text-on-surface-variant/75">
                    Waiting for spoken Malayalam from your paired Android phone...
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-surface/75">
                <span className="font-body text-label-sm 2xl:text-body-md text-on-surface-variant tabular-nums">
                  {words} {words === 1 ? 'word' : 'words'} &bull; {chars} chars
                </span>

                <div className="flex items-center gap-2">
                  <ActionButton
                    variant="glass"
                    size="sm"
                    disabled={!displayUnicode}
                    icon={<MaterialIcon name="bookmark_add" className="text-[16px]" />}
                    onClick={handleSave}
                  >
                    {savedBadge ? 'Saved!' : 'Save'}
                  </ActionButton>
                  <ActionButton
                    variant="glass"
                    size="sm"
                    disabled={!displayUnicode}
                    icon={<MaterialIcon name="content_copy" className="text-[16px]" />}
                    onClick={handleCopyUnicode}
                  >
                    {copiedKey === 'unicode' ? 'Copied Unicode' : 'Copy Unicode'}
                  </ActionButton>
                </div>
              </div>
            </GlassCard>
          )}

          {showKarthika && (
            <GlassCard
              as="section"
              variant="tier-2"
              aria-label="ML-TT Karthika legacy buffer"
              className={`${
                viewMode === 'split' ? 'lg:col-span-5' : ''
              } rounded-xl p-5 lg:p-6 xl:p-8 2xl:p-10 flex flex-col justify-between gap-4 xl:gap-gutter-lg min-h-[220px] lg:min-h-[300px] xl:min-h-[360px] 2xl:min-h-[440px] 3xl:min-h-[500px]`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface/75 pb-3">
                <div className="inline-flex items-center gap-2">
                  <span className="font-headline text-title-md 2xl:text-lg text-on-surface">
                    ML-TT Karthika
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-container text-on-emerald-container font-body font-semibold text-[11px]">
                    Word 2007 Ready
                  </span>
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-center">
                <GlassCard
                  variant="tier-3"
                  className="rounded-md p-gutter-md 2xl:p-6 flex flex-col gap-2 min-h-[110px] 2xl:min-h-[150px] justify-center"
                >
                  <span className="font-body text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                    Legacy Glyph Output
                  </span>
                  {displayKarthika ? (
                    <code className="font-mono text-sm xl:text-base 2xl:text-lg leading-relaxed text-on-surface break-words select-all">
                      {displayKarthika}
                    </code>
                  ) : (
                    <span className="font-mono text-mono-sm text-on-surface-variant/75">
                      — Empty buffer —
                    </span>
                  )}
                </GlassCard>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-surface/75">
                <span className="font-body text-label-sm text-on-surface-variant">
                  One-click paste for Word 2007
                </span>
                <ActionButton
                  variant="primary"
                  size="sm"
                  disabled={!displayKarthika}
                  icon={<MaterialIcon name="content_copy" className="text-[16px]" />}
                  onClick={handleCopyKarthika}
                >
                  {copiedKey === 'karthika' ? 'Copied ML-TT!' : 'Copy ML-TT Karthika'}
                </ActionButton>
              </div>
            </GlassCard>
          )}
        </div>

        {/* Bottom Action & Telemetry Bar */}
        <GlassCard
          variant="tier-3"
          className="shrink-0 rounded-xl px-4 sm:px-gutter-md 2xl:px-6 py-2.5 2xl:py-3 flex flex-wrap items-center justify-between gap-3 sm:gap-gutter-md"
        >
          <div className="flex flex-wrap items-center gap-3 sm:gap-gutter-md">
            <span className="inline-flex items-center gap-1.5 font-body text-label-sm 2xl:text-body-md text-on-surface-variant">
              <MaterialIcon name="smartphone" className="text-[16px] text-primary" />
              <span>Android Mic Relay</span>
            </span>
            <span className="hidden sm:inline text-outline" aria-hidden="true">
              |
            </span>
            <ToggleSwitch
              compact
              checked={autoCopy}
              onChange={handleToggleAutoCopy}
              label="Auto-copy on finalize"
            />
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <ActionButton
              variant="primary"
              size="sm"
              disabled={!displayUnicode}
              icon={<MaterialIcon name="bolt" className="text-[16px]" />}
              onClick={handlePrimaryCopy}
            >
              {copiedKey ? 'Copied!' : 'Quick Copy Active'}
            </ActionButton>
          </div>
        </GlassCard>
      </div>
    </main>
  );
}
